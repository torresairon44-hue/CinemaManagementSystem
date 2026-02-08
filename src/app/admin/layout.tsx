'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  FiHome,
  FiFilm,
  FiCalendar,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiTag,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import CommandPalette from '@/components/CommandPalette';
import ThemeToggle from '@/components/ThemeToggle';
import NotificationSystem from '@/components/NotificationSystem';
import SearchBar from '@/components/SearchBar';

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<any[]>([]);

  // Add notification
  const addNotification = (type: 'success' | 'error' | 'info' | 'warning', message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, type, message, duration: 3000 }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  // Search items
  const searchItems = [
    { id: 'dashboard', title: 'Dashboard', type: 'Page', icon: <FiHome /> },
    { id: 'movies', title: 'Movies', type: 'Page', icon: <FiFilm /> },
    { id: 'screenings', title: 'Screenings', type: 'Page', icon: <FiCalendar /> },
    { id: 'bookings', title: 'Bookings', type: 'Page', icon: <FiTag /> },
    { id: 'users', title: 'Users', type: 'Page', icon: <FiUsers /> },
    { id: 'settings', title: 'Settings', type: 'Page', icon: <FiSettings /> },
  ];

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session?.user) {
      addNotification('error', 'Please log in to access the admin panel');
      router.push('/login');
      return;
    }
    
    if (session.user.role !== 'ADMIN') {
      addNotification('error', 'You do not have permission to access the admin panel');
      router.push('/');
      return;
    }
  }, [session, status, router]);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    addNotification('success', 'Logged out successfully');
    router.push('/login');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-[#0D0D1A]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"
          ></motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg font-medium text-gray-300"
          >
            Initializing Matrix...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (!session?.user || session.user.role !== 'ADMIN') {
    return null;
  }

  interface NavLinkProps {
    href: string;
    icon: React.ReactNode;
    label: string;
  }
  
  const NavLink = ({ href, icon, label }: NavLinkProps) => {
    const isActive = pathname && (pathname === href || (href !== '/admin' && pathname.startsWith(href)));
  
    return (
      <Link href={href} passHref>
        <motion.div
          className={`flex items-center space-x-4 py-3 px-4 rounded-xl transition-all duration-300 relative overflow-hidden group
            ${isActive
              ? 'bg-red-900/40 text-white shadow-lg backdrop-blur-sm border border-red-500/50'
              : 'text-gray-400 hover:text-white hover:bg-gray-800/50 hover:shadow-md'}
          `}
          whileHover={{ scale: 1.02, x: 5 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Active State Glowing Border Effect */}
          {isActive && (
            <motion.div
              className="absolute inset-0 rounded-xl"
              animate={{ 
                boxShadow: "0 0 5px rgba(239, 68, 68, 0.8), 0 0 10px rgba(239, 68, 68, 0.4), 0 0 15px rgba(239, 68, 68, 0.2)",
                opacity: [0.8, 1, 0.8],
                scale: [1, 1.01, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              style={{ pointerEvents: "none", zIndex: 1 }}
            />
          )}

          {/* Interactive Aura Background */}
          <motion.div
            className="absolute inset-0 rounded-xl bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            initial={{ scale: 0.8, filter: "blur(10px)" }}
            animate={{ scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ pointerEvents: "none", zIndex: 2 }}
          />

          <motion.div
            className={`relative z-10 text-xl ${isActive ? 'text-red-400' : 'text-blue-400'}`}
            initial={{ scale: 1, rotate: 0, x: 0 }}
            animate={{ scale: isActive ? 1.1 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            {icon}
          </motion.div>
          {isSidebarOpen && (
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="relative z-10 text-lg font-medium"
            >
              {label}
            </motion.span>
          )}
        </motion.div>
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#0D0D1A] text-white">
      <NotificationSystem notifications={notifications} onRemove={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} />
      
      {/* Sidebar */}
      <motion.aside
        className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-[#0D0D1A] to-[#1A1A2E] border-r border-gray-800/50 z-20 ${!isSidebarOpen ? 'hidden' : ''}`}
        initial={{ width: 280 }}
        animate={{ width: 280 }}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 border-b border-gray-800/50 relative overflow-hidden">
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <motion.span
                    className="text-2xl font-bold tracking-tight relative flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.span
                      className="inline-block bg-clip-text text-transparent bg-gradient-to-r from-gray-200 to-white pr-0.5"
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
                          "0 0 5px rgba(239,68,68,0.5)",
                          "0 0 25px rgba(239,68,68,0.9)",
                          "0 0 5px rgba(239,68,68,0.5)"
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
                  </motion.span>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/50"
              >
                {isSidebarOpen ? <FiChevronLeft className="h-6 w-6 text-white" /> : <FiChevronRight className="h-6 w-6 text-white" />}
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <NavLink href="/admin" icon={<FiHome />} label="Dashboard" />
            <NavLink href="/admin/movies" icon={<FiFilm />} label="Movies" />
            <NavLink href="/admin/screenings" icon={<FiCalendar />} label="Screenings" />
            <NavLink href="/admin/user-bookings" icon={<FiTag />} label="Bookings" />
            <NavLink href="/admin/users" icon={<FiUsers />} label="Users" />
            <NavLink href="/admin/settings" icon={<FiSettings />} label="Settings" />
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-800/50">
            <motion.button
              onClick={handleLogout}
              className="w-full flex items-center space-x-4 py-3 px-4 rounded-xl text-gray-400 hover:text-white transition-all duration-300 relative overflow-hidden group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                animate={{
                  x: ["-100%", "100%"],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
              <FiLogOut className="text-xl relative z-10" />
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-lg font-medium relative z-10"
                >
                  Logout
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>
      </motion.aside>

      {/* Toggle Button when Sidebar is Closed */}
      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="fixed left-4 top-4 p-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/50 z-20"
        >
          <FiChevronRight className="h-6 w-6 text-white" />
        </button>
      )}

      <motion.main
        className="flex-1 flex flex-col overflow-hidden"
        initial={{ marginLeft: isSidebarOpen ? 280 : 80 }}
        animate={{ marginLeft: isSidebarOpen ? 280 : 80 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <div className="flex-1 p-6 overflow-y-auto">
          {children}
        </div>
      </motion.main>
      <CommandPalette searchItems={searchItems} />
    </div>
  );
};

export default AdminLayout; 