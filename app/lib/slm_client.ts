let enginePromise: Promise<any> | null = null;
let engineRef: any = null;

async function initEngine() {
  if (engineRef) return engineRef;
  if (!enginePromise) {
    enginePromise = (async () => {
      const { CreateMLCEngine } = await import('@mlc-ai/web-llm');
      try {
        // Default small model for latency; can be made configurable
        engineRef = await CreateMLCEngine('Phi-3-mini-4k-instruct-q4f16_1-MLC', { gpuDetectionForceEnabled: true });
      } catch (e) {
        engineRef = null;
      }
      return engineRef;
    })();
  }
  return enginePromise;
}

function enforceOneSentence(text: string, maxWords = 25): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  const firstSentence = normalized.split(/(?<=[.!?])\s+/)[0] || normalized;
  const words = firstSentence.split(' ');
  const clipped = words.slice(0, maxWords).join(' ');
  // ensure terminating period
  return /[.!?]$/.test(clipped) ? clipped : clipped + '.';
}

export type OneSentenceOptions = {
  temperature?: number;
  maxTokens?: number;
};

export async function* generateOneSentence(
  question: string,
  context: string,
  opts: OneSentenceOptions = {}
): AsyncGenerator<string, string, unknown> {
  // Prefer GPT wrapper if server key exists
  try {
    const res = await fetch('/api/gpt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, context }) });
    if (res.ok) {
      const data = await res.json();
      const sent = enforceOneSentence(data?.answer || "I don't know.");
      yield sent;
      return sent;
    }
  } catch {}
  const engine = await initEngine();
  const system = 'You are Remora. Answer in one, short, truthful sentence (<= 20 words). If unknown, say: "I don\'t know." Do not add extra sentences.';
  const user = `Context:\n${context}\n\nQuestion: ${question}\nAnswer (one short sentence):`;

  if (!engine || !engine.chat?.completions?.create) {
    // Fallback: extract first relevant line from context
    const fallback = enforceOneSentence(context.split(/\n+/)[0] || "I don't know.");
    yield fallback;
    return fallback;
  }

  let acc = '';
  const stream = await engine.chat.completions.create({
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: opts.temperature ?? 0.2,
    max_tokens: opts.maxTokens ?? 40,
    stream: true,
  } as any);

  for await (const chunk of stream) {
    const delta: string = chunk?.choices?.[0]?.delta?.content || '';
    if (delta) {
      acc += delta;
      // Optionally stream trimmed version (not strictly one-sentence until end)
      yield acc;
    }
  }
  const final = enforceOneSentence(acc || "I don't know.");
  return final;
}


