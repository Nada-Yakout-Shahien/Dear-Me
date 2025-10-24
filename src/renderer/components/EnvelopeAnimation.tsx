import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface EnvelopeAnimationProps {
  onComplete: () => void;
}

export function EnvelopeAnimation({ onComplete }: EnvelopeAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 1500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
        className="relative"
      >
        {/* Envelope body */}
        <div className="relative w-80 h-48 bg-gradient-to-br from-pastel-pink to-pastel-purple rounded-lg shadow-2xl">
          {/* Envelope flap */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -180 }}
            transition={{ delay: 0.5, duration: 1 }}
            style={{ transformOrigin: 'top', transformStyle: 'preserve-3d' }}
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-br from-pastel-purple to-pastel-pink rounded-t-lg"
          >
            {/* Triangle shape for flap */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 320 96"
              preserveAspectRatio="none"
            >
              <path
                d="M0,0 L160,96 L320,0 Z"
                fill="url(#gradient)"
                fillOpacity="0.9"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F2E5FF" />
                  <stop offset="100%" stopColor="#FFE5E5" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>

          {/* Letter peek */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: -20, opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="absolute inset-x-4 top-8 h-32 bg-white rounded shadow-lg p-4"
          >
            <div className="space-y-2">
              <div className="h-2 bg-pastel-purple bg-opacity-20 rounded w-3/4" />
              <div className="h-2 bg-pastel-purple bg-opacity-20 rounded w-full" />
              <div className="h-2 bg-pastel-purple bg-opacity-20 rounded w-5/6" />
            </div>
          </motion.div>

          {/* Heart seal */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="absolute -bottom-6 left-1/2 transform -translate-x-1/2"
          >
            <div className="w-12 h-12 bg-red-400 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Sparkles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              x: [0, (i % 2 === 0 ? 1 : -1) * (20 + i * 10)],
              y: [0, -20 - i * 5]
            }}
            transition={{ 
              delay: 0.8 + i * 0.1,
              duration: 0.8
            }}
            className="absolute top-1/2 left-1/2"
          >
            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
