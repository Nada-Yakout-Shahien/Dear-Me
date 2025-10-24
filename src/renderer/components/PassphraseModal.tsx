import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface PassphraseModalProps {
  onSubmit: (passphrase: string) => Promise<boolean>;
  onCancel: () => void;
}

export function PassphraseModal({ onSubmit, onCancel }: PassphraseModalProps) {
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passphrase.trim()) {
      setError('Please enter a passphrase');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const success = await onSubmit(passphrase);
      if (!success) {
        setAttempts(prev => prev + 1);
        setError(`Incorrect passphrase. ${3 - attempts} attempts remaining.`);
        setPassphrase('');
        
        if (attempts >= 2) {
          setTimeout(() => {
            onCancel();
          }, 2000);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to decrypt letter');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pastel-purple to-pastel-pink p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-full">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Encrypted Letter</h2>
              <p className="text-white text-opacity-90 text-sm">
                Enter your passphrase to unlock
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Passphrase
            </label>
            <div className="relative">
              <input
                type={showPassphrase ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter your passphrase..."
                className="w-full px-4 py-3 pr-12 border-2 border-pastel-purple rounded-xl focus:outline-none focus:ring-4 focus:ring-pastel-purple focus:ring-opacity-30"
                autoFocus
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassphrase(!showPassphrase)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {showPassphrase ? (
                  <EyeOff className="w-5 h-5 text-gray-500" />
                ) : (
                  <Eye className="w-5 h-5 text-gray-500" />
                )}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-100 border border-red-200 rounded-lg flex items-center gap-2 text-red-700"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </motion.div>
          )}

          {/* Info */}
          <div className="mb-6 p-4 bg-pastel-blue bg-opacity-20 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> If you've forgotten your passphrase, the letter cannot be recovered. 
              This is by design to ensure your privacy and security.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-pastel-purple to-pastel-pink text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="inline-block animate-spin">⏳</span>
              ) : (
                'Unlock Letter'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
