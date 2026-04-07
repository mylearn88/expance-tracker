'use server';

import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signupSchema, type SignupInput } from './schemas';

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function registerUser(input: SignupInput): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { name, email, password } = parsed.data;

  try {
    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return {
        success: false,
        error: 'An account with this email already exists. Try signing in.',
      };
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    return { success: true };
  } catch (error) {
    console.error('[registerUser]', error);
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}
