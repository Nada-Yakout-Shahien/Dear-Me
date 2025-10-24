import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Lock, Calendar, Star } from 'lucide-react';

interface LandingProps {
  onGetStarted: () => void;
  letterCount: number;
}

export function Landing({ onGetStarted, letterCount }: LandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center p-8 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 10, -10, 0]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="absolute top-20 left-20 opacity-20"
        >
          <Heart className="w-16 h-16 text-pastel-pink" />
        </motion.div>
          <motion.div
            animate={{ 
              y: [0, 20, 0],
              rotate: [0, -10, 10, 0]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              repeatType: "reverse"
            }}
            className="absolute bottom-20 right-20 opacity-20"
          >
            <Star className="w-20 h-20 text-yellow-400" />
          </motion.div>
      </div>

      <div className="max-w-6xl w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Logo/Title */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mb-8"
          >
            <div className="inline-block p-8 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full shadow-2xl mb-8">
              <Heart className="w-20 h-20 text-white heartbeat" />
            </div>
            <h1 className="text-8xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6 font-display">
              Dear Me
            </h1>
            <p className="text-3xl text-white font-handwriting">
              Write letters to your future self ✨
            </p>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 mt-16"
          >
            <FeatureCard
              icon={<Calendar className="w-8 h-8" />}
              title="Schedule Delivery"
              description="Choose when your future self receives each letter"
              delay={0.6}
            />
            <FeatureCard
              icon={<Lock className="w-8 h-8" />}
              title="Secure & Private"
              description="Your letters are encrypted and stored locally"
              delay={0.7}
            />
            <FeatureCard
              icon={<Star className="w-8 h-8 text-yellow-400" />}
              title="Beautiful Experience"
              description="Delightful animations when opening your letters"
              delay={0.8}
            />
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <motion.button
              onClick={onGetStarted}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-2xl px-16 py-6 mb-6 rounded-2xl shadow-2xl font-bold bg-gradient-to-r from-primary to-secondary hover:shadow-3xl transition-all duration-300"
            >
              ✨ Start Writing ✨
            </motion.button>
            {letterCount > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="text-text-secondary text-lg mt-4"
              >
                You have {letterCount} letter{letterCount !== 1 ? 's' : ''} in your collection 💕
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description, 
  delay 
}: { 
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="card bg-gradient-to-br from-pink-500/20 to-purple-600/20 backdrop-blur-sm text-center group cursor-default shadow-lg hover:shadow-xl transition-all duration-300 border border-pink-400/30"
    >
      <div className="flex justify-center mb-4 text-pink-400 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3 text-white font-display">{title}</h3>
      <p className="text-gray-300">{description}</p>
    </motion.div>
  );
}
