import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Mail, Calendar, Clock, Star, Crown, Send, ArrowRight, Lock } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface LandingProps {
  onGetStarted: () => void;
  letterCount: number;
}

export function CuteLanding({ onGetStarted, letterCount }: LandingProps) {
  const { t } = useTranslation();

  const features = [
    {
      icon: Calendar,
      title: t('landing.feature1Title'),
      description: t('landing.feature1Desc'),
      color: 'primary'
    },
    {
      icon: Lock,
      title: t('landing.feature2Title'),
      description: t('landing.feature2Desc'),
      color: 'secondary'
    },
    {
      icon: Heart,
      title: t('landing.feature3Title'),
      description: t('landing.feature3Desc'),
      color: 'accent'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-cute flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Hearts */}
        <motion.div
          animate={{
            y: [0, -30, 0],
            rotate: [0, 15, -15, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="absolute top-20 left-10 opacity-20"
        >
          <Heart className="w-12 h-12 text-primary-400" fill="currentColor" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, 25, 0],
            rotate: [0, -10, 10, 0],
            scale: [1, 0.9, 1]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            repeatType: "reverse",
            delay: 1
          }}
          className="absolute top-32 right-16 opacity-15"
        >
          <Mail className="w-16 h-16 text-secondary-400" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            repeatType: "reverse",
            delay: 2
          }}
          className="absolute bottom-24 left-20 opacity-20"
        >
          <Star className="w-10 h-10 text-accent-400" fill="currentColor" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, 30, 0],
            rotate: [0, -8, 8, 0]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            repeatType: "reverse",
            delay: 0.5
          }}
          className="absolute bottom-16 right-12 opacity-25"
        >
          <Crown className="w-14 h-14 text-primary-300" />
        </motion.div>

        {/* Background Pattern */}
        <div className="absolute inset-0 bg-dots opacity-5"></div>
      </div>

      <div className="max-w-4xl w-full relative z-10">
        {/* Main Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          {/* App Logo */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-8"
          >
            <div className="w-24 h-24 rounded-full bg-gradient-cute flex items-center justify-center shadow-cute-xl animate-heart-beat">
              <Heart className="text-white" size={40} fill="currentColor" />
            </div>
          </motion.div>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-4xl md:text-6xl font-cute font-bold mb-4 bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-600 bg-clip-text text-transparent"
          >
            {t('landing.welcome')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed"
          >
            {t('landing.subtitle')}
          </motion.p>

          {/* Letter Count Display */}
          {letterCount > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-cute-2xl px-6 py-4 mb-8"
            >
              <Crown className="text-accent-400" size={20} />
              <span className="text-white font-medium">
                {t('landing.letterCount', { count: letterCount })}
              </span>
              <div className="flex gap-1">
                {[...Array(Math.min(letterCount, 5))].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 + i * 0.1 }}
                    className="w-2 h-2 bg-accent-400 rounded-full animate-pulse-cute"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button
              onClick={onGetStarted}
              className="btn btn-primary btn-lg flex items-center gap-3 px-8 py-4 text-lg font-semibold shadow-cute-xl hover:shadow-cute-2xl transition-all duration-300 animate-bounce-cute"
            >
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Send size={20} />
              </motion.div>
              {t('landing.startWriting')}
              <ArrowRight size={20} />
            </button>

            {letterCount > 0 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="btn btn-secondary btn-lg px-6 py-4"
                onClick={() => window.location.hash = '#inbox'}
              >
                <Mail size={20} className="mr-2" />
                {t('inbox.title')}
              </motion.button>
            )}
          </motion.div>
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="grid md:grid-cols-3 gap-6 mt-16"
        >
          {features.map((feature, index) => {
            const IconComponent = feature.icon;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6 + index * 0.2, duration: 0.6 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="card bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300 group"
              >
                <div className="text-center">
                  <motion.div
                    className={`w-16 h-16 mx-auto mb-4 rounded-cute-xl bg-gradient-${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                    whileHover={{ rotate: 5 }}
                  >
                    <IconComponent className="text-white" size={28} />
                  </motion.div>

                  <h3 className="text-xl font-cute font-semibold mb-3 text-white">
                    {feature.title}
                  </h3>

                  <p className="text-white/80 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 0.8 }}
          className="text-center mt-16"
        >
          <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-sm rounded-cute-2xl px-8 py-4 border border-white/10">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Crown className="text-accent-400" size={20} />
            </motion.div>
            <span className="text-white/80 font-medium">
              {t('landing.noLetters')}
            </span>
            <motion.button
              onClick={onGetStarted}
              className="text-accent-400 hover:text-accent-300 font-semibold transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('landing.startWriting')}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
