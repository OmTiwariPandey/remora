import { NextResponse } from 'next/server';
import { loadStory } from '@/lib/store';

export async function GET() {
  try {
    const story = await loadStory();
    return NextResponse.json({ story });
  } catch {
    return NextResponse.json({ story: '' });
  }
}


