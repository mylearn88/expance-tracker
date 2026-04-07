import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text || text.trim().length < 3) {
      return NextResponse.json({ suggestion: '' });
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 30,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content: `You complete expense notes. The user is typing a short expense description.
Continue their sentence naturally in 5-10 words. Output ONLY the continuation text — no quotes, no explanation.
Examples:
"bought coffee" → "and sandwich at the café for 350"
"taxi to" → "office, paid driver 400 rupees"
"groceries from" → "metro store, vegetables and fruits 1200"
"dinner with" → "family at restaurant, total 2500"`,
        },
        {
          role: 'user',
          content: text.trim(),
        },
      ],
    });

    const suggestion = completion.choices[0]?.message?.content?.trim() ?? '';
    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error('AI suggest error:', error.message);
    return NextResponse.json({ suggestion: '', error: error.message });
  }
}
