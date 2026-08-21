# Quest bridge protocol

Run `pnpm bridge` on the laptop, then have both the browser and Quest app join the same session (for example, `demo-room`) over Wi-Fi.

For the Level 1 clear sequence, open `/levels/blink`, connect the browser and Quest to the same session, finish the LED wiring in VR, then press **Run**. The browser advances to Level 2 only after this bridge accepts both the Arduino blink program and the VR circuit.

In Quest, use the laptop's LAN address, for example `http://192.168.1.5:3001`. Do not use `localhost` on the headset: that points to the Quest itself.

## Quest → bridge

Emit `session:join` with `{ "sessionId": "demo-room" }`, then send `circuit:update` whenever a wire snaps or a component is placed:

```json
{
  "sessionId": "demo-room",
  "circuit": {
    "components": [
      { "id": "led-1", "type": "led", "anode": "row-12", "cathode": "row-13" },
      { "id": "resistor-1", "type": "resistor", "a": "row-11", "b": "row-12" }
    ],
    "wires": [
      { "from": "D13", "to": "row-11" },
      { "from": "row-13", "to": "GND" }
    ]
  }
}
```

## Bridge → Quest

Listen for `simulation:led`. Locate the Unity object by `componentId` and set its emissive material / light to `on`.

```json
{ "componentId": "led-1", "on": true }
```

Also listen for `circuit:result` and `simulation:complete` to show wiring errors or completion state in VR.
