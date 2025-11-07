export function downsamplePCM(
  input: Float32Array,
  inputSampleRate: number,
  targetSampleRate = 16000
): Float32Array {
  if (targetSampleRate === inputSampleRate) return input;
  const ratio = inputSampleRate / targetSampleRate;
  const newLen = Math.floor(input.length / ratio);
  const result = new Float32Array(newLen);
  let idx = 0;
  let pos = 0;
  while (idx < newLen) {
    result[idx++] = input[Math.floor(pos)] || 0;
    pos += ratio;
  }
  return result;
}

export function concatFloat32(chunks: Float32Array[]): Float32Array {
  const total = chunks.reduce((a, c) => a + c.length, 0);
  const out = new Float32Array(total);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}


