'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit, FiTrash2, FiCopy, FiMoreVertical } from 'react-icons/fi';

interface ContextMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  color?: string;
}

interface ContextMenuProps {
  items: ContextMenuItem[];
  position: { x: number; y: number };
  onClose: () => void;
}

export default function ContextMenu({ items, position, onClose }: ContextMenuProps) {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as Element).closest('.context-menu')) {
        onClose();
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="context-menu fixed z-50"
        style={{
          top: position.y,
          left: position.x,
        }}
      >
        <div className="bg-[#121218] border border-gray-800/50 rounded-lg shadow-xl overflow-hidden backdrop-blur-sm">
          {items.map((item, index) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
              onClick={() => {
                item.onClick();
                onClose();
              }}
              className={`w-full px-4 py-2 flex items-center space-x-3 text-sm ${
                item.color || 'text-gray-300'
              } hover:text-white transition-colors duration-200`}
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                {item.icon}
              </motion.div>
              <span>{item.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
} 