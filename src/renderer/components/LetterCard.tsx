import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Lock, Tag, Paperclip, Clock, Mail, CheckCircle, Trash2 } from 'lucide-react';
import { Letter } from '../../shared/types/letter';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface LetterCardProps {
  letter: Letter;
  onOpen: () => void;
  onDelete: () => void;
}

export function LetterCard({ letter, onOpen, onDelete }: LetterCardProps) {
  const getStatusIcon = () => {
    switch (letter.status) {
      case 'scheduled':
        return <Clock className="w-4 h-4" />;
      case 'locked':
        return <Lock className="w-4 h-4" />;
      case 'ready':
        return <Mail className="w-4 h-4" />;
      case 'opened':
        return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getStatusColor = () => {
    switch (letter.status) {
      case 'scheduled':
        return 'bg-pastel-yellow text-yellow-800';
      case 'locked':
        return 'bg-gray-200 text-gray-700';
      case 'ready':
        return 'bg-pastel-green text-green-800';
      case 'opened':
        return 'bg-pastel-blue text-blue-800';
    }
  };

  const canOpen = letter.status === 'ready' || letter.status === 'opened';
  const timeUntilDelivery = dayjs(letter.delivery_date).fromNow();
  const isOverdue = dayjs().isAfter(letter.delivery_date) && letter.status === 'scheduled';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`card cursor-pointer relative overflow-hidden ${
        canOpen ? 'hover:shadow-2xl' : 'opacity-75'
      }`}
      onClick={canOpen ? onOpen : undefined}
    >
      {/* Status Badge */}
      <div className={`absolute top-4 right-4 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
        {getStatusIcon()}
        <span className="capitalize">{letter.status}</span>
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold mb-2 pr-24 serif">
        {letter.title}
      </h3>

      {/* Preview */}
      {letter.content && !letter.is_encrypted && (
        <p className="text-gray-600 text-sm line-clamp-2 mb-4">
          {letter.content.substring(0, 100)}...
        </p>
      )}
      {letter.is_encrypted && (
        <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
          <Lock className="w-4 h-4" />
          <span>This letter is encrypted</span>
        </div>
      )}

      {/* Delivery Date */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
        <Calendar className="w-4 h-4" />
        <span>
          {letter.status === 'opened' 
            ? `Opened ${dayjs(letter.opened_at).format('MMM D, YYYY')}`
            : isOverdue
            ? <span className="text-red-500">Overdue - was due {timeUntilDelivery}</span>
            : `Delivery ${timeUntilDelivery}`
          }
        </span>
      </div>

      {/* Tags */}
      {letter.tags && letter.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {letter.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 bg-pastel-purple bg-opacity-20 text-pastel-purple text-xs rounded-full"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
          {letter.tags.length > 3 && (
            <span className="text-xs text-gray-500">+{letter.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {letter.attachments && letter.attachments.length > 0 && (
            <div className="flex items-center gap-1">
              <Paperclip className="w-3 h-3" />
              <span>{letter.attachments.length}</span>
            </div>
          )}
          <span>{dayjs(letter.created_at).format('MMM D, YYYY')}</span>
        </div>

        {letter.status === 'opened' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1 hover:bg-red-100 rounded transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        )}
      </div>

      {/* Decorative gradient */}
      {canOpen && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-pastel-purple to-pastel-pink" />
      )}
    </motion.div>
  );
}
