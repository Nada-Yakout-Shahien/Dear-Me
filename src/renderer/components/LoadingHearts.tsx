import React from 'react';
import { motion } from 'framer-motion';
import { HeartIcon } from './Icons';

interface LoadingHeartsProps {
  text?: string;
}

export function LoadingHearts({ text }: LoadingHeartsProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="flex gap-4">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{
              scale: [0.8, 1.3, 0.8],
              opacity: [0.5, 1, 0.5],
              y: [0, -15, 0],
              rotate: [0, 10, -10, 0]
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
            className="relative"
          >
            <HeartIcon size={32} color="var(--primary)" />
            <motion.div
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0, 0.3, 0]
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                delay: i * 0.3,
                ease: "easeOut"
              }}
              className="absolute inset-0 bg-primary rounded-full blur-sm"
            />
          </motion.div>
        ))}
      </div>
      {text && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-text-secondary text-lg font-medium"
        >
          {text} 💕
        </motion.p>
      )}
    </div>
  );
}
