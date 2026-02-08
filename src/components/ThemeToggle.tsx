'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiMoon } from 'react-icons/fi';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(prefersDark);
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    // Add your theme switching logic here
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      className="fixed bottom-4 left-4 z-40 p-3 rounded-full bg-gray-800/80 backdrop-blur-sm border border-gray-700/50 shadow-lg"
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDark ? 180 : 0 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
      >
        {isDark ? (
          <FiSun className="text-yellow-400 w-5 h-5" />
        ) : (
          <FiMoon className="text-blue-400 w-5 h-5" />
        )}
      </motion.div>
    </motion.button>
  );
} 