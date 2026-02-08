'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { FiSearch, FiX, FiHome, FiFilm, FiCalendar, FiUsers, FiSettings, FiTag } from 'react-icons/fi';

interface SearchItem {
  id: string;
  title: string;
  type: string;
  icon: React.ReactNode;
}

interface CommandPaletteProps {
  searchItems: SearchItem[];
}

interface Command {
  id: string;
  name: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export default function CommandPalette({ searchItems }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const router = useRouter();

  const commands: Command[] = [
    {
      id: 'dashboard',
      name: 'Go to Dashboard',
      icon: <FiHome />,
      shortcut: '⌘K D',
      action: () => router.push('/admin'),
    },
    {
      id: 'movies',
      name: 'Manage Movies',
      icon: <FiFilm />,
      shortcut: '⌘K M',
      action: () => router.push('/admin/movies'),
    },
    {
      id: 'screenings',
      name: 'Manage Screenings',
      icon: <FiCalendar />,
      shortcut: '⌘K S',
      action: () => router.push('/admin/screenings'),
    },
    {
      id: 'bookings',
      name: 'View Bookings',
      icon: <FiTag />,
      shortcut: '⌘K B',
      action: () => router.push('/admin/user-bookings'),
    },
    {
      id: 'users',
      name: 'Manage Users',
      icon: <FiUsers />,
      shortcut: '⌘K U',
      action: () => router.push('/admin/users'),
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: <FiSettings />,
      shortcut: '⌘K ,',
      action: () => router.push('/admin/settings'),
    },
  ];

  const filteredCommands = commands.filter(command =>
    command.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen(open => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-[20vh]"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="w-full max-w-2xl bg-[#121218] border border-gray-800/50 rounded-xl shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-800/50">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search commands..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  autoFocus
                />
                <button
                  onClick={() => setIsOpen(false)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <FiX />
                </button>
              </div>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              {filteredCommands.map((command, index) => (
                <motion.button
                  key={command.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => {
                    command.action();
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-800/50 transition-colors duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <motion.div
                      className="text-gray-400 group-hover:text-red-400"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      {command.icon}
                    </motion.div>
                    <span className="text-gray-200">{command.name}</span>
                  </div>
                  {command.shortcut && (
                    <span className="text-xs text-gray-500 group-hover:text-gray-400">
                      {command.shortcut}
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 