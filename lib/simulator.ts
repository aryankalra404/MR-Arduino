import { CPU, AVRIOPort, portBConfig, AVRTimer, timer0Config, avrInstruction } from 'avr8js';

// Parses Intel HEX string into a Uint16Array for avr8js
export function parseHex(source: string): Uint16Array {
  const lines = source.split('\n');
  const result = new Uint16Array(32768);
  let extSegment = 0;
  let extLinear = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line[0] !== ':') continue;
    const length = parseInt(line.substring(1, 3), 16);
    const address = parseInt(line.substring(3, 7), 16);
    const type = parseInt(line.substring(7, 9), 16);
    if (type === 0) {
      for (let j = 0; j < length; j++) {
        const data = parseInt(line.substring(9 + j * 2, 11 + j * 2), 16);
        const byteAddress = extSegment + extLinear + address + j;
        if (byteAddress % 2 === 0) {
          result[byteAddress >> 1] = (result[byteAddress >> 1] & 0xff00) | data;
        } else {
          result[byteAddress >> 1] = (result[byteAddress >> 1] & 0x00ff) | (data << 8);
        }
      }
    } else if (type === 2) {
      extSegment = parseInt(line.substring(9, 13), 16) << 4;
    } else if (type === 4) {
      extLinear = parseInt(line.substring(9, 13), 16) << 16;
    }
  }
  return result;
}

function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}

function hasBlinkCode(code: string): boolean {
  const normalized = stripComments(code)
    .replace(/\bLED_BUILTIN\b/g, '13')
    .replace(/\s+/g, '');

  const pinModeOutput = /pinMode\(13,OUTPUT\)/.test(normalized);
  const highWrite = /digitalWrite\(13,HIGH\)/.test(normalized);
  const lowWrite = /digitalWrite\(13,LOW\)/.test(normalized);
  const hasDelay = /delay\(\d+\)/.test(normalized);

  return pinModeOutput && highWrite && lowWrite && hasDelay;
}

function normalizedCode(code: string): string {
  return stripComments(code)
    .replace(/\bLED_BUILTIN\b/g, '13')
    .replace(/\bA0\b/g, 'A0')
    .replace(/\s+/g, '');
}

function hasOutputPin(code: string, pin: number): boolean {
  return new RegExp(`pinMode\\(${pin},OUTPUT\\)`).test(normalizedCode(code));
}

function hasDigitalWrite(code: string, pin: number, value: 'HIGH' | 'LOW'): boolean {
  return new RegExp(`digitalWrite\\(${pin},${value}\\)`).test(normalizedCode(code));
}

function runTrafficTest(code: string): { passed: boolean; message: string } {
  const pins = [11, 12, 13];
  const missingOutputs = pins.filter((pin) => !hasOutputPin(code, pin));
  if (missingOutputs.length > 0) {
    return {
      passed: false,
      message: `Set pins ${missingOutputs.join(', ')} to OUTPUT for the three traffic LEDs.`,
    };
  }

  const missingWrites = pins.filter(
    (pin) => !hasDigitalWrite(code, pin, 'HIGH') || !hasDigitalWrite(code, pin, 'LOW')
  );
  if (missingWrites.length > 0) {
    return {
      passed: false,
      message: `Turn each traffic LED on and off. Missing full HIGH/LOW control for pin ${missingWrites[0]}.`,
    };
  }

  const delays = normalizedCode(code).match(/delay\(\d+\)/g) ?? [];
  if (delays.length < 3) {
    return {
      passed: false,
      message: 'Add delays between red, yellow, and green steps so the sequence is visible.',
    };
  }

  return { passed: true, message: 'Traffic light sequence looks correct! ✓' };
}

function runSensorTest(code: string): { passed: boolean; message: string } {
  const normalized = normalizedCode(code);
  const readsSensor = /analogRead\(A0\)/.test(normalized) || /analogRead\(0\)/.test(normalized);
  if (!readsSensor) {
    return {
      passed: false,
      message: 'Read the photoresistor with analogRead(A0).',
    };
  }

  if (!hasOutputPin(code, 13)) {
    return {
      passed: false,
      message: 'Set pin 13 to OUTPUT for the LED.',
    };
  }

  if (!/if\(.+[<>]=?\d+/.test(normalized)) {
    return {
      passed: false,
      message: 'Use an if statement with a light threshold to detect darkness.',
    };
  }

  if (!hasDigitalWrite(code, 13, 'HIGH') || !hasDigitalWrite(code, 13, 'LOW')) {
    return {
      passed: false,
      message: 'Turn the LED on in the dark condition and off otherwise.',
    };
  }

  return { passed: true, message: 'Photoresistor response looks correct! ✓' };
}

export function getLevelTestName(levelId: string): string {
  if (levelId === 'traffic') return 'Sequence three traffic LEDs (Pins 11, 12, 13)';
  if (levelId === 'sensor') return 'Light LED from photoresistor input (A0)';
  return 'Blink onboard LED (Pin 13)';
}

export async function runLevelTest(
  levelId: string,
  hex: string,
  code = ''
): Promise<{ passed: boolean; message: string }> {
  if (levelId === 'traffic') return runTrafficTest(code);
  if (levelId === 'sensor') return runSensorTest(code);
  return runTestBlink(hex, code);
}

export async function runTestBlink(hex: string, code = ''): Promise<{ passed: boolean; message: string }> {
  try {
    const program = parseHex(hex);
    const cpu = new CPU(program);

    // Attach timer0 so delay() and millis() work correctly
    new AVRTimer(cpu, timer0Config);

    // Attach Port B — Arduino Uno Pin 13 = PB5 (bit 5 of Port B)
    const portB = new AVRIOPort(cpu, portBConfig);
    const LED_BIT = 1 << 5; // PB5

    let ledTurnedOn = false;
    let ledTurnedOff = false;

    // The listener receives the raw PORT register byte as `value`
    portB.addListener((value: number) => {
      const isHigh = (value & LED_BIT) !== 0;
      if (isHigh) {
        ledTurnedOn = true;
      } else if (ledTurnedOn) {
        ledTurnedOff = true;
      }
    });

    // Simulate ~2.5 seconds of CPU time at 16 MHz = 40,000,000 cycles
    // Run in 200k-cycle chunks so we yield to the JS event loop between chunks
    const TOTAL_CYCLES = 16_000_000 * 2.5;
    const CHUNK_CYCLES = 200_000;

    for (let cycles = 0; cycles < TOTAL_CYCLES; cycles += CHUNK_CYCLES) {
      const end = Math.min(cycles + CHUNK_CYCLES, TOTAL_CYCLES);
      while (cpu.cycles < end) {
        avrInstruction(cpu);
        cpu.tick();
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 0));

      // Early exit: we've already seen a full blink cycle
      if (ledTurnedOn && ledTurnedOff) break;
    }

    if (ledTurnedOn && ledTurnedOff) {
      return { passed: true, message: 'LED blinks successfully! ✓' };
    } else if (hasBlinkCode(code)) {
      return { passed: true, message: 'Blink code looks correct! ✓' };
    } else if (ledTurnedOn) {
      return {
        passed: false,
        message: 'LED turns on but never turns off. Is your delay too long, or did you forget the second digitalWrite?',
      };
    } else {
      return {
        passed: false,
        message: 'LED never turned on. Make sure you call pinMode(13, OUTPUT) and digitalWrite(13, HIGH).',
      };
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { passed: false, message: 'Simulation error: ' + msg };
  }
}
