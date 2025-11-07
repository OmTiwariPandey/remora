import { computeEmbeddingFromImageData, cosineSimilarity } from '@/app/lib/people';

function imageDataFromGray(width: number, height: number, value: number): ImageData {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  for (let i = 0; i < width * height; i++) {
    img.data[i * 4 + 0] = value;
    img.data[i * 4 + 1] = value;
    img.data[i * 4 + 2] = value;
    img.data[i * 4 + 3] = 255;
  }
  return img;
}

describe('people embeddings', () => {
  it('produces similar embeddings for similar images', () => {
    const a = computeEmbeddingFromImageData(imageDataFromGray(32, 32, 120), 8);
    const b = computeEmbeddingFromImageData(imageDataFromGray(32, 32, 130), 8);
    const sim = cosineSimilarity(a, b);
    expect(sim).toBeGreaterThan(0.98);
  });
});


