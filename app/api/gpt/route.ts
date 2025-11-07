import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { question, context } = await req.json();
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: 'OPENAI_API_KEY missing' }, { status: 500 });
    const system = 'You are Remora. Answer strictly in one short sentence (<= 20 words). If unknown, respond: "I don\'t know."';
    const user = `Context:\n${context || ''}\n\nQuestion: ${question}\nAnswer (one short sentence):`;
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        max_tokens: 64,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim?.() || "I don't know.";
    return NextResponse.json({ answer: text });
  } catch (e) {
    return NextResponse.json({ error: 'gpt_failed' }, { status: 500 });
  }
}


