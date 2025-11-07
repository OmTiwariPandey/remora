// Lightweight wrapper around @xenova/transformers Whisper ASR
let _ready: Promise<any> | null = null;
let _pipeline: any = null;

export async function getASR() {
  if (_pipeline) return _pipeline;
  if (!_ready) {
    _ready = (async () => {
      const { pipeline, env } = await import("@xenova/transformers");
      // Prefer WebGPU when available
      (env as any).ALLOW_LOCAL_MODELS = false;
      try { (env as any).BACKEND = "webgpu"; } catch {}
      _pipeline = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en");
      return _pipeline;
    })();
  }
  return _ready;
}

export async function transcribePCM16k(pcm: Float32Array) {
  const asr = await getASR();
  // transformers expects raw float32 array with 16kHz
  const res = await asr(pcm, { chunk_length_s: 5, stride_length_s: 1, return_timestamps: false });
  return res?.text || "";
}


