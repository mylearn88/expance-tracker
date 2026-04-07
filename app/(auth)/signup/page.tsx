'use client';

import { Suspense, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { signupSchema, type SignupInput } from '@/features/auth/schemas';
import { registerUser } from '@/features/auth/actions';

/* ── helpers ── */
function getStrength(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STR_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STR_BAR   = ['', 'bg-red-500', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'];
const STR_TEXT  = ['', 'text-red-500', 'text-yellow-500', 'text-blue-600', 'text-green-600'];

function EyeToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
      aria-label={open ? 'Hide' : 'Show'}>
      {open ? (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      )}
    </button>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function SignupForm() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  const pwValue = useWatch({ control, name: 'password' }) ?? '';
  const strength = getStrength(pwValue);

  const onSubmit = async (data: SignupInput) => {
    setServerError('');
    const result = await registerUser(data);
    if (!result.success) {
      setServerError(result.error ?? 'Registration failed. Please try again.');
      return;
    }
    // Auto sign-in after successful registration
    const signInResult = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    if (signInResult?.error) {
      router.push('/login?registered=true');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  };

  const inputCls = (err: boolean) =>
    `w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all outline-none
     focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500
     ${err ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`;

  return (
    <div className="min-h-screen flex">
      {/* ── Left brand panel ── */}
      <motion.div
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #4338ca 0%, #6d28d9 50%, #7c3aed 100%)' }}
      >
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl backdrop-blur-sm">💰</div>
          <span className="text-white font-bold text-lg tracking-tight">Expense Tracker</span>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}
              className="text-4xl font-bold text-white leading-snug"
            >
              Start your financial journey today
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="mt-3 text-indigo-200 text-lg"
            >
              Join thousands who&apos;ve taken control of their spending.
            </motion.p>
          </div>

          {/* Testimonial */}
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6"
          >
            <p className="text-white/90 text-sm leading-relaxed">
              &ldquo;I saved over $400 in my first month just by seeing where my money was actually going.
              This app changed everything.&rdquo;
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-400 flex items-center justify-center text-white font-bold text-sm">S</div>
              <div>
                <p className="text-white font-semibold text-sm">Sarah K.</p>
                <p className="text-indigo-200 text-xs">Freelance Designer</p>
              </div>
            </div>
          </motion.div>

          {/* Mini stats */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="grid grid-cols-3 gap-3"
          >
            {[
              { value: 'Free', label: 'Forever plan' },
              { value: '< 2min', label: 'Setup time' },
              { value: 'No CC', label: 'Required' },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3 text-center">
                <p className="text-white font-bold text-sm">{s.value}</p>
                <p className="text-indigo-200 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="relative z-10 text-indigo-200/70 text-xs"
        >
          Already have an account?{' '}
          <Link href="/login" className="text-white hover:underline font-medium">Sign in</Link>
        </motion.p>
      </motion.div>

      {/* ── Right form panel ── */}
      <motion.div
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex-1 flex items-center justify-center bg-white p-8 overflow-y-auto"
      >
        <div className="w-full max-w-sm py-6">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <span className="text-2xl">💰</span>
            <span className="font-bold text-gray-900">Expense Tracker</span>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Free forever. No credit card required.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <AnimatePresence mode="wait">
              {serverError && (
                <motion.div
                  key="err"
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600"
                >
                  {serverError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
              <input {...register('name')} type="text" autoComplete="name" placeholder="John Doe"
                className={inputCls(!!errors.name)} />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input {...register('email')} type="email" autoComplete="email" placeholder="you@example.com"
                className={inputCls(!!errors.email)} />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'}
                  autoComplete="new-password" placeholder="••••••••"
                  className={inputCls(!!errors.password) + ' pr-10'} />
                <EyeToggle open={showPw} onToggle={() => setShowPw((v) => !v)} />
              </div>
              {/* Strength bar */}
              {pwValue && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((l) => (
                      <div key={l}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${strength >= l ? STR_BAR[strength] : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <p className={`text-xs mt-1 font-medium ${STR_TEXT[strength]}`}>{STR_LABEL[strength]}</p>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm password</label>
              <div className="relative">
                <input {...register('confirmPassword')} type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password" placeholder="••••••••"
                  className={inputCls(!!errors.confirmPassword) + ' pr-10'} />
                <EyeToggle open={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold text-sm mt-2
                hover:bg-indigo-700 active:bg-indigo-800 transition-colors
                disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? <><Spinner /> Creating account…</> : 'Create account'}
            </motion.button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-3 border border-gray-300
              rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Sign up with Google
          </motion.button>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:text-indigo-800 font-semibold">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
