import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const PROMPT_TEMPLATE = (note) => `You are an expense parsing assistant. Convert the user's expense note into structured data.
You must:
- Fix spelling errors
- Identify individual items
- Extract prices if mentioned
- Calculate total if possible
- Assign a suitable category from: Food & Dining, Transportation, Shopping, Entertainment, Healthcare, Housing, Utilities, Education, Travel, Other
- Suggest improvements if input is unclear

Return ONLY valid JSON with no explanation, no markdown, no code fences. The JSON must have exactly these fields:
{
  "corrected_text": string,
  "items": [{ "name": string, "price": number | null }],
  "total": number | null,
  "category": string,
  "suggestions": string | null
}

Rules:
- If a price is unclear or not mentioned, set it to null
- Do not guess prices
- Keep item names clean and concise

User note: "${note}"`;

export async function POST(request) {
  try {
    const { note } = await request.json();

    if (!note || !note.trim()) {
      return NextResponse.json({ success: false, error: 'Note is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(PROMPT_TEMPLATE(note.trim()));
    const text = result.response.text().trim();

    // Strip markdown code fences if Gemini wraps the JSON anyway
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json({ success: false, error: 'AI returned invalid JSON' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (error) {
    const msg = error.message || '';
    if (msg.includes('API_KEY') || msg.includes('API key')) {
      return NextResponse.json({ success: false, error: 'Invalid Gemini API key' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
