import { buildIndex, topK } from '@/app/lib/retrieval';

describe('retrieval', () => {
  it('returns relevant chunks', () => {
    const chunks = [
      { id: 1, text: 'Alice was born in 1990 in Seattle.', tokens: [] as string[] },
      { id: 2, text: 'She loves hiking in the Cascades.', tokens: [] as string[] },
      { id: 3, text: 'Bob was born in 1985 in Boston.', tokens: [] as string[] },
    ];
    const index = buildIndex(chunks.map(c => ({ ...c, tokens: [] })) as any);
    // buildIndex retokenizes; now query
    const res = topK('Alice born', index, 2);
    expect(res[0].id).toBe(1);
  });
});


