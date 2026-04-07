import type { NextAuthConfig } from 'next-auth';

/**
 * Edge-safe auth config — no Node.js-only imports (bcrypt, mongoose).
 * Used by middleware and as the base config spread into auth.ts.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [],
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
};
