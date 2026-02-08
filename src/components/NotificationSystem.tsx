'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration?: number;
}

interface NotificationSystemProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

const icons = {
  success: <FiCheck className="text-green-400" />,
  error: <FiX className="text-red-400" />,
  info: <FiInfo className="text-blue-400" />,
  warning: <FiAlertCircle className="text-yellow-400" />,
};

const colors = {
  success: 'bg-green-500/10 border-green-500/20',
  error: 'bg-red-500/10 border-red-500/20',
  info: 'bg-blue-500/10 border-blue-500/20',
  warning: 'bg-yellow-500/10 border-yellow-500/20',
};

export default function NotificationSystem({ notifications, onRemove }: NotificationSystemProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-4">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`${colors[notification.type]} backdrop-blur-sm border rounded-lg shadow-lg p-4 min-w-[300px] max-w-md`}
          >
            <div className="flex items-start space-x-3">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="flex-shrink-0"
              >
                {icons[notification.type]}
              </motion.div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">
                  {notification.message}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onRemove(notification.id)}
                className="flex-shrink-0 text-gray-400 hover:text-white transition-colors duration-200"
              >
                <FiX />
              </motion.button>
            </div>
            {notification.duration && (
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: notification.duration / 1000, ease: "linear" }}
                className="absolute bottom-0 left-0 h-0.5 bg-white/20 origin-left"
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
} 