import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import connectDB from '@/lib/mongodb';
import Expense from '@/models/Expense';

export async function PUT(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    await connectDB();
    const body = await request.json();

    // userId in the filter ensures users cannot edit another user's expense
    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      body,
      { new: true, runValidators: true }
    );
    if (!expense)
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: expense });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    await connectDB();

    // userId in the filter ensures users cannot delete another user's expense
    const expense = await Expense.findOneAndDelete({ _id: id, userId: session.user.id });
    if (!expense)
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
