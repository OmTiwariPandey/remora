let _objDet: any = null;
let _clf: any = null;
let _readyDet: Promise<any> | null = null;
let _readyClf: Promise<any> | null = null;

export async function getObjectDetector() {
  if (_objDet) return _objDet;
  if (!_readyDet) {
    _readyDet = (async () => {
      const { pipeline, env } = await import("@xenova/transformers");
      try { (env as any).BACKEND = "webgpu"; } catch {}
      try {
        _objDet = await pipeline("object-detection", "Xenova/detr-resnet-50");
      } catch {
        try { (env as any).BACKEND = "wasm"; } catch {}
        _objDet = await pipeline("object-detection", "Xenova/detr-resnet-50");
      }
      return _objDet;
    })();
  }
  return _readyDet;
}

export async function getSceneClassifier() {
  if (_clf) return _clf;
  if (!_readyClf) {
    _readyClf = (async () => {
      const { pipeline, env } = await import("@xenova/transformers");
      try { (env as any).BACKEND = "webgpu"; } catch {}
      try {
        _clf = await pipeline("image-classification", "Xenova/vit-base-patch16-224");
      } catch {
        try { (env as any).BACKEND = "wasm"; } catch {}
        _clf = await pipeline("image-classification", "Xenova/vit-base-patch16-224");
      }
      return _clf;
    })();
  }
  return _readyClf;
}

export type DetectedObject = { label: string; score: number; box: { x: number; y: number; width: number; height: number } };

export async function detectObjectsFromCanvas(canvas: HTMLCanvasElement): Promise<DetectedObject[]> {
  try {
    const det = await getObjectDetector();
    const out = await det(canvas as any, { threshold: 0.3 });
    return (out || []).map((o: any) => ({ label: o.label, score: o.score, box: { x: o.box.x, y: o.box.y, width: o.box.width, height: o.box.height } }));
  } catch {
    return [];
  }
}

export async function classifySceneFromCanvas(canvas: HTMLCanvasElement): Promise<string> {
  try {
    const clf = await getSceneClassifier();
    const out = await clf(canvas as any, { topk: 1 });
    const top = Array.isArray(out) ? out[0] : out;
    return top?.label || "";
  } catch {
    return "";
  }
}


