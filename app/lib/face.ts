let _session: any = null;
let _ready: Promise<any> | null = null;

export async function initArcFace(modelUrl = "https://huggingface.co/onnx/models/resolve/main/vision/body_analysis/arcface/arcfaceresnet100-8.onnx") {
  if (_session) return _session;
  if (!_ready) {
    _ready = (async () => {
      const ort = await import("onnxruntime-web");
      const session = await ort.InferenceSession.create(modelUrl, { executionProviders: ["wasm"], graphOptimizationLevel: "all" as any });
      _session = session;
      return session;
    })();
  }
  return _ready;
}

function preprocessTo112x112(img: ImageData): Float32Array {
  // Resize via canvas to 112x112, then normalize to BGR, mean/std
  const tmp = document.createElement("canvas");
  tmp.width = 112; tmp.height = 112;
  const g = tmp.getContext("2d")!;
  const src = document.createElement("canvas"); src.width = img.width; src.height = img.height; src.getContext("2d")!.putImageData(img, 0, 0);
  g.drawImage(src, 0, 0, 112, 112);
  const d = g.getImageData(0, 0, 112, 112).data;
  const out = new Float32Array(1 * 3 * 112 * 112);
  const mean = [127.5, 127.5, 127.5];
  const std = [128, 128, 128];
  // NCHW BGR
  let p = 0;
  for (let c = 0; c < 3; c++) {
    for (let y = 0; y < 112; y++) {
      for (let x = 0; x < 112; x++) {
        const idx = (y * 112 + x) * 4;
        const r = d[idx]; const g2 = d[idx + 1]; const b = d[idx + 2];
        const v = c === 0 ? b : c === 1 ? g2 : r;
        out[p++] = (v - mean[c]) / std[c];
      }
    }
  }
  return out;
}

export async function arcFaceEmbedding(img: ImageData): Promise<number[] | null> {
  try {
    const session = await initArcFace();
    const ort = await import("onnxruntime-web");
    const input = preprocessTo112x112(img);
    const tensor = new ort.Tensor("float32", input, [1, 3, 112, 112]);
    const feeds: Record<string, any> = {};
    feeds[session.inputNames[0]] = tensor;
    const results = await session.run(feeds);
    const output = results[session.outputNames[0]] as any;
    const data = Array.from(output.data as Float32Array);
    const norm = Math.sqrt(data.reduce((a, v) => a + v * v, 0)) || 1;
    return data.map((v) => v / norm);
  } catch {
    return null;
  }
}


