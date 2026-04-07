import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';
import AuthSessionProvider from '@/components/providers/SessionProvider';
import MuiThemeProvider from '@/components/providers/MuiThemeProvider';
import ReactQueryProvider from '@/components/providers/ReactQueryProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Expense Tracker',
  description: 'Track and manage your expenses with ease',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthSessionProvider>
          <ReactQueryProvider>
            <MuiThemeProvider>
              <Toaster
                position="top-right"
                richColors
                toastOptions={{ style: { borderRadius: '12px', fontSize: '14px' } }}
              />
              {children}
            </MuiThemeProvider>
          </ReactQueryProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
