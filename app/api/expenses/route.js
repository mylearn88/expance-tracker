import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import connectDB from '@/lib/mongodb';
import Expense from '@/models/Expense';

export async function GET(request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category  = searchParams.get('category');
    const startDate = searchParams.get('startDate');
    const endDate   = searchParams.get('endDate');
    const search    = searchParams.get('search');

    // Always scope to the authenticated user
    const query = { userId: session.user.id };

    if (category && category !== 'all') query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    if (search) query['items.name'] = { $regex: search, $options: 'i' };

    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    return NextResponse.json({ success: true, data: expenses });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const body = await request.json();
    const expense = await Expense.create({ ...body, userId: session.user.id });
    return NextResponse.json({ success: true, data: expense }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
