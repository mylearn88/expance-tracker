import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { authConfig } from './auth.config';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    // Google provider — only registered when env vars exist
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),

    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        try {
          await connectDB();
          const user = await User.findOne({ email: email.toLowerCase() }).select(
            '+password'
          );
          if (!user || !user.password) return null;

          const isValid = await bcrypt.compare(password, user.password);
          if (!isValid) return null;

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
          };
        } catch (err) {
          console.error('[auth.authorize]', err);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    /**
     * On Google sign-in: upsert the user in MongoDB so we have a consistent
     * internal _id for all providers. Mutates user.id to the DB _id.
     */
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          await connectDB();
          let dbUser = await User.findOne({ email: user.email.toLowerCase() });
          if (!dbUser) {
            dbUser = await User.create({
              name: user.name ?? 'User',
              email: user.email.toLowerCase(),
              image: user.image,
              role: 'user',
              emailVerified: new Date(),
            });
          }
          user.id = dbUser._id.toString();
        } catch (err) {
          console.error('[auth.signIn - google]', err);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? 'user';
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = (token.role ?? 'user') as 'user' | 'admin';
      }
      return session;
    },
  },
});
