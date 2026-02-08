"use client";
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import { FiUser } from 'react-icons/fi';

export default function UserDashboard() {
  const { data: session } = useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  return (
    <>
      <Navbar />
      <div
        className="min-h-screen relative px-4 sm:px-6 lg:px-8 pt-16"
        style={{ backgroundImage: `url('/navbar-bg.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        {/* Dark overlay for the entire page background */}
        <div className="absolute inset-0 bg-black/70"></div>

        {/* Main content container for centering */}
        <div className="relative z-20 h-full flex items-center justify-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-32">
        <motion.h1
          initial={{ opacity: 0, scale: 0.8, skewX: -10, textShadow: "0px 0px 0px rgba(239, 68, 68, 0)" }}
          animate={{ opacity: 1, scale: 1, skewX: 0, textShadow: "0px 0px 10px rgba(239, 68, 68, 0.7)" }}
          transition={{
            duration: 1,
            ease: "easeOut",
            delay: 0.2,
            repeat: 0, // Ensure it plays only once
            stiffness: 100, // For spring effect
            damping: 10, // For spring effect
          }}
              className="relative z-10 text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 drop-shadow-lg"
        >
          Welcome, {session?.user?.name || 'User'}!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              className="relative z-10 text-gray-200 mb-8 text-lg md:text-xl"
        >
          This is your user page.
        </motion.p>
            <div className="relative z-10 flex space-x-4 justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.8, ease: "easeOut" }}
            whileHover={{ scale: 1.05, boxShadow: "0px 0px 15px rgba(239, 68, 68, 0.6)" }}
            whileTap={{ scale: 0.95 }}
          >
            <Link href="/bookings" className="px-6 py-3 bg-red-500 rounded-lg text-white font-semibold shadow-lg hover:bg-red-600 transition-all duration-300">My Bookings</Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease: "easeOut" }}
            whileHover={{ scale: 1.05, boxShadow: "0px 0px 15px rgba(100, 100, 100, 0.6)" }}
            whileTap={{ scale: 0.95 }}
          >
            <Link href="/profile" className="px-6 py-3 bg-gray-700 rounded-lg text-white font-semibold shadow-lg hover:bg-gray-600 transition-all duration-300">Profile</Link>
          </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Removed User Icon Button */}
    </>
  );
} 