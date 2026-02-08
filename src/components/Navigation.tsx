'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';
import { motion } from 'framer-motion';
import { FiUser } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

export default function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  const router = useRouter();

  return (
    <>
      {!isAuthRoute && <Navbar />}
      <main className={`min-h-screen ${isAdminRoute ? 'bg-gray-900' : 'bg-black'}`}>
        {children}
      </main>
      {!isAuthRoute && !isAdminRoute && <Footer />}
    </>
  );
} 