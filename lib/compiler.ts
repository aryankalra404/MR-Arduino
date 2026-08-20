export interface CompileResult {
  hex?: string;
  stderr?: string;
  stdout?: string;
  error?: string;
}

export async function compileCode(code: string): Promise<CompileResult> {
  try {
    const response = await fetch("https://hexi.wokwi.com/build", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sketch: code,
        board: "uno",
      }),
    });

    const data = await response.json();
    return data;
  } catch (err: any) {
    return { error: err.message || "Failed to compile" };
  }
}
