import { DM_Sans } from 'next/font/google';

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={dmSans.className} style={{ minHeight: '100vh', background: '#f8f4ee' }}>
      {children}
    </div>
  );
}
