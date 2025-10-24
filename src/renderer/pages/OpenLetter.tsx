import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Trash2, Reply, Calendar, Lock, Tag, Image as ImageIcon, Share2 } from 'lucide-react';
import { Letter } from '../../shared/types/letter';
import dayjs from 'dayjs';
import { EnvelopeAnimation } from '../components/EnvelopeAnimation';
import { PassphraseModal } from '../components/PassphraseModal';

interface OpenLetterProps {
  letter: Letter;
  onClose: () => void;
  onDelete: (id: string) => void;
  onReply: () => void;
}

export function OpenLetter({ letter, onClose, onDelete, onReply }: OpenLetterProps) {
  const [isOpening, setIsOpening] = useState(true);
  const [showPassphraseModal, setShowPassphraseModal] = useState(false);
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    // Check if letter needs to be opened
    if (letter.status === 'ready' && !letter.opened_at) {
      openLetter();
    } else if (letter.is_encrypted && !decryptedContent) {
      setShowPassphraseModal(true);
      setIsOpening(false);
    } else {
      // Letter already opened, skip animation
      setTimeout(() => setIsOpening(false), 1500);
    }
  }, [letter]);

  const openLetter = async () => {
    try {
      if (letter.is_encrypted) {
        setShowPassphraseModal(true);
      } else {
        // Mark letter as opened
        await window.electronAPI.letter.open(letter.id);
        playOpenSound();
        setTimeout(() => setIsOpening(false), 1500);
      }
    } catch (error) {
      console.error('Failed to open letter:', error);
      setIsOpening(false);
    }
  };

  const handlePassphraseSubmit = async (passphrase: string) => {
    try {
      const result = await window.electronAPI.letter.open(letter.id, passphrase);
      if (result.success && result.data) {
        setDecryptedContent(result.data.content);
        setShowPassphraseModal(false);
        playOpenSound();
        setTimeout(() => setIsOpening(false), 1500);
      } else {
        throw new Error(result.error || 'Failed to decrypt');
      }
    } catch (error) {
      console.error('Failed to decrypt letter:', error);
      return false; // Keep modal open
    }
    return true;
  };

  const playOpenSound = () => {
    // Play a gentle chime sound when letter opens
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZURE');
    audio.volume = 0.3;
    audio.play().catch(() => {
      // Ignore audio errors
    });
  };

  const handleExportPDF = async () => {
    try {
      const result = await window.electronAPI.letter.export(letter.id, 'pdf');
      if (result.success) {
        window.electronAPI.system.showNotification('Export Successful', 'Letter exported as PDF');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
    }
  };

  const handleExportJSON = async () => {
    try {
      const result = await window.electronAPI.letter.export(letter.id, 'json');
      if (result.success) {
        window.electronAPI.system.showNotification('Export Successful', 'Letter exported as JSON');
      }
    } catch (error) {
      console.error('Failed to export JSON:', error);
    }
  };

  const handleDelete = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 5000);
      return;
    }

    onDelete(letter.id);
    onClose();
  };

  const displayContent = decryptedContent || letter.content || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <AnimatePresence>
        {isOpening ? (
          <EnvelopeAnimation onComplete={() => setIsOpening(false)} />
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-pastel-pink to-pastel-purple p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-bold serif mb-2">{letter.title}</h2>
                  <div className="flex items-center gap-4 text-white text-opacity-90 text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Written {dayjs(letter.created_at).format('MMMM D, YYYY')}
                    </span>
                    {letter.opened_at && (
                      <span className="flex items-center gap-1">
                        Opened {dayjs(letter.opened_at).format('MMMM D, YYYY')}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Tags */}
              {letter.tags && letter.tags.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {letter.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs"
                    >
                      <Tag className="w-3 h-3 inline mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Encryption indicator */}
              {letter.is_encrypted && (
                <div className="flex items-center gap-2 mt-3 text-sm">
                  <Lock className="w-4 h-4" />
                  <span>This letter was encrypted</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto max-h-[50vh]">
              <div className="prose prose-lg max-w-none">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="handwriting text-xl leading-relaxed whitespace-pre-wrap"
                >
                  {displayContent}
                </motion.div>
              </div>

              {/* Attachments */}
              {letter.attachments && letter.attachments.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="mt-8"
                >
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-pastel-purple" />
                    Attached Memories
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    {letter.attachments.map((attachment, index) => (
                      <motion.div
                        key={attachment.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="relative group cursor-pointer"
                      >
                        <img
                          src={`file://${attachment.file_path}`}
                          alt={attachment.file_name}
                          className="w-full h-32 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-shadow"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity rounded-lg flex items-center justify-center">
                          <Download className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Actions */}
            <div className="border-t border-gray-200 p-6">
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-2 px-4 py-2 text-pastel-purple hover:bg-pastel-purple hover:bg-opacity-10 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export PDF</span>
                  </button>
                  <button
                    onClick={handleExportJSON}
                    className="flex items-center gap-2 px-4 py-2 text-pastel-purple hover:bg-pastel-purple hover:bg-opacity-10 rounded-lg transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Export JSON</span>
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={onReply}
                    className="flex items-center gap-2 px-4 py-2 bg-pastel-green text-green-800 hover:bg-opacity-80 rounded-lg transition-colors"
                  >
                    <Reply className="w-4 h-4" />
                    <span>Reply</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      showDeleteConfirm
                        ? 'bg-red-500 text-white'
                        : 'bg-red-100 text-red-600 hover:bg-red-200'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{showDeleteConfirm ? 'Confirm Delete' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Passphrase Modal */}
      {showPassphraseModal && (
        <PassphraseModal
          onSubmit={handlePassphraseSubmit}
          onCancel={() => {
            setShowPassphraseModal(false);
            onClose();
          }}
        />
      )}
    </div>
  );
}
