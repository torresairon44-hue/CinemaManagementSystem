'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiUser, FiLogOut } from 'react-icons/fi';
import { useSession, signOut } from 'next-auth/react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  // Temporarily comment out to debug navbar visibility
  if ((pathname ?? '').startsWith('/admin')) return null;

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Movies', path: '/movies' },
    { name: 'Bookings', path: '/bookings' },
    { name: 'Contact Us', path: '/contact' },
    { name: 'About Us', path: '/about' },
  ];

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.href = '/login';
  };

  return (
    <nav className="fixed top-0 w-full bg-transparent z-50">
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
      >
        {/* Background Blur and Border for Glass Effect */}
        <div className="absolute inset-0 glass-morphism rounded-full shadow-lg border border-red-500/20 backdrop-blur-md opacity-90"></div>

        {/* QuickShow Logo */}
        <Link href="/" className="relative flex items-center z-20 overflow-hidden group">
          <motion.div
            className="text-2xl font-bold tracking-tight relative flex items-center"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.span
              className="inline-block text-white pr-0.5"
              animate={{
                textShadow: [
                  "0 0 5px rgba(255,255,255,0.3)",
                  "0 0 15px rgba(255,255,255,0.6)",
                  "0 0 5px rgba(255,255,255,0.3)"
                ]
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              Cinema
            </motion.span>
            <motion.span
              className="inline-block text-red-500 font-extrabold text-3xl relative"
              initial={{ opacity: 1 }}
              animate={{
                rotate: [0, 5, -5, 0],
                scale: [1, 1.3, 1],
                opacity: [1, 0.8, 1, 0.9, 1],
                x: [0, 2, -2, 0],
                y: [0, -2, 2, 0],
                textShadow: [
                  "0 0 5px rgba(255,0,0,0.5)",
                  "0 0 25px rgba(255,0,0,0.9)",
                  "0 0 5px rgba(255,0,0,0.5)"
                ]
              }}
              transition={{
                duration: 0.7,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut"
              }}
            >
              X
            </motion.span>
            {/* Animated Underline Effect */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", ease: "easeOut" }}
              className="absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0 opacity-50 transform origin-left"
            />
          </motion.div>
          {/* Subtle light streak on hover */}
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-red-500/30 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
        </Link>

        {/* Desktop Menu - Centered Rounded Container */}
        <div className="hidden md:flex relative z-20 items-center space-x-2 px-3 py-1 rounded-full">
          {navItems.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.05, ease: "easeOut" }}
              whileHover={{
                scale: 1.1,
                textShadow: "0 0 15px rgba(255,0,0,0.7)",
                color: "#fff",
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.9 }}
              className="relative group"
            >
              <Link
                href={item.path}
                className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 
                  ${pathname === item.path ? 'text-white bg-red-500/20 glass-morphism shadow-inner-glow' : 'text-gray-300 hover:text-white'}`}
              >
                {item.name}
                {pathname === item.path && (
                  <motion.span
                    layoutId="underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-500 to-red-800 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </Link>
              {/* Subtle hover background glow */}
              <span className="absolute inset-0 rounded-full bg-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none animate-pulse-slow-fade"></span>
            </motion.div>
          ))}
        </div>

        {/* Login/Profile/Logout Button - positioned to the right */}
        <div className="hidden md:flex items-center relative z-20">
          {session?.user ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: (navItems.length + 1) * 0.05, ease: "easeOut" }}
                whileHover={{ scale: 1.1, textShadow: "0px 0px 10px rgba(255,0,0,0.7)", transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.9 }}
                className="group"
              >
                <Link
                  href="/profile"
                  className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors relative overflow-hidden 
                    ${pathname === '/profile' ? 'bg-red-500/20 text-white shadow-md glass-morphism border border-red-500/30' : 'text-gray-200 hover:bg-red-500/20 hover:text-white glass-morphism border border-transparent hover:border-red-500/30'}
                  `}
                >
                  <FiUser className="mr-1" /> Profile
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-red-500/10 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></span>
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: (navItems.length + 2) * 0.05, ease: "easeOut" }}
                whileHover={{ scale: 1.1, boxShadow: "0px 0px 20px rgba(255,0,0,0.7)", transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.9 }}
                className="group"
              >
                <button
                  onClick={handleLogout}
                  className="flex items-center px-4 py-2 rounded-full text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors ml-2 shadow-lg relative overflow-hidden button-neon"
                >
                  <FiLogOut className="mr-1" /> Logout
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></span>
                </button>
              </motion.div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: (navItems.length + 1) * 0.05, ease: "easeOut" }}
              whileHover={{ scale: 1.1, boxShadow: "0px 0px 20px rgba(255,0,0,0.7)", transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.9 }}
              className="group"
            >
              <Link
                href="/login"
                className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-700 transition-colors shadow-lg relative overflow-hidden button-neon"
              >
                Login
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></span>
              </Link>
            </motion.div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center relative z-20">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-white hover:text-red-500 focus:outline-none transition-colors"
          >
            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </motion.div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden glass-morphism border-t border-red-500/20"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05, ease: "easeOut" }}
                whileHover={{ scale: 1.05, x: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href={item.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-red-500/20 transition-colors`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              </motion.div>
            ))}
            {session?.user ? (
              <>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: navItems.length * 0.05, ease: "easeOut" }}
                  whileHover={{ scale: 1.05, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href="/profile"
                    className={`flex items-center px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      pathname === '/profile' ? 'bg-red-500/20 text-white' : 'text-white hover:bg-red-500/20'
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <FiUser className="mr-2" /> Profile
                  </Link>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: (navItems.length + 1) * 0.05, ease: "easeOut" }}
                  whileHover={{ scale: 1.05, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center px-3 py-2 rounded-md text-base font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                  >
                    <FiLogOut className="mr-2" /> Logout
                  </button>
                </motion.div>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: navItems.length * 0.05, ease: "easeOut" }}
                whileHover={{ scale: 1.05, x: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/login"
                  className="block px-3 py-2 rounded-md text-base font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar; 