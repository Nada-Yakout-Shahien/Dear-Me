import React from 'react';
import { motion } from 'framer-motion';

interface CuteAppIconProps {
  size?: number;
  className?: string;
}

export function CuteAppIcon({ size = 64, className = '' }: CuteAppIconProps) {
  return (
    <motion.div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
      animate={{
        rotate: [0, 5, -5, 0],
        scale: [1, 1.05, 1]
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {/* Background Circle with Gradient */}
      <div 
        className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-400 via-purple-500 to-pink-500 shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, #FF6B9D 0%, #C084FC 50%, #F472B6 100%)',
          boxShadow: '0 10px 30px rgba(255, 107, 157, 0.4), 0 0 0 4px rgba(255, 255, 255, 0.1)'
        }}
      />
      
      {/* Heart Icon */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{
          scale: [1, 1.1, 1]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <svg
          width={size * 0.6}
          height={size * 0.6}
          viewBox="0 0 24 24"
          fill="white"
          className="drop-shadow-lg"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </motion.div>
      
      {/* Sparkle Effects */}
      <motion.div
        className="absolute top-2 right-2 w-2 h-2 bg-yellow-300 rounded-full"
        animate={{
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          delay: 0
        }}
      />
      <motion.div
        className="absolute bottom-3 left-3 w-1.5 h-1.5 bg-yellow-200 rounded-full"
        animate={{
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          delay: 0.5
        }}
      />
      <motion.div
        className="absolute top-4 left-2 w-1 h-1 bg-yellow-100 rounded-full"
        animate={{
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          delay: 1
        }}
      />
    </motion.div>
  );
}
