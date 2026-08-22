export async function generateLogo(prompt: string): Promise<Buffer> {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${Math.random()}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Pollinations API returned ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return buffer;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate logo: ${error.message}`);
    }
    throw new Error('Failed to generate logo: Unknown error');
  }
}
