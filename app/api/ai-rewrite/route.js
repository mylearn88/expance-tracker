import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text || text.trim().length < 3) {
      return NextResponse.json({ rewritten: '' });
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 120,
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: `You rewrite expense note text to make it clearer and more readable.
Keep the same meaning and details. Fix grammar, spelling, and phrasing. Be concise.
Output ONLY the rewritten text — no quotes, no explanation, no prefix like "Rewritten:".`,
        },
        {
          role: 'user',
          content: text.trim(),
        },
      ],
    });

    const rewritten = completion.choices[0]?.message?.content?.trim() ?? '';
    return NextResponse.json({ rewritten });
  } catch (error) {
    console.error('AI rewrite error:', error.message);
    return NextResponse.json({ rewritten: '', error: error.message });
  }
}
