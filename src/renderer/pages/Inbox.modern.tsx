import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, Calendar, Clock, Search, Filter, 
  Trash2, Eye, Archive, Star, ChevronRight,
  InboxIcon, Send, CheckCircle
} from 'lucide-react';
import { Letter } from '../../shared/types/letter';
import { useTranslation } from '../hooks/useTranslation';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface InboxProps {
  letters: Letter[];
  onOpenLetter: (letter: Letter) => void;
  onDeleteLetter: (letterId: string) => void;
  onRefresh: () => void;
}

export function ModernInbox({ letters, onOpenLetter, onDeleteLetter, onRefresh }: InboxProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'ready' | 'opened' | 'locked'>('all');
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Filter and search letters
  const filteredLetters = useMemo(() => {
    let filtered = letters;

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(letter => letter.status === filterStatus);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(letter => 
        letter.title.toLowerCase().includes(query) ||
        letter.content.toLowerCase().includes(query) ||
        letter.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Sort by delivery date
    return filtered.sort((a, b) => 
      new Date(b.delivery_date).getTime() - new Date(a.delivery_date).getTime()
    );
  }, [letters, filterStatus, searchQuery]);

  // Group letters by status
  const groupedLetters = useMemo(() => {
    const groups = {
      ready: [] as Letter[],
      scheduled: [] as Letter[],
      opened: [] as Letter[],
      locked: [] as Letter[]
    };

    filteredLetters.forEach(letter => {
      if (letter.status in groups) {
        groups[letter.status as keyof typeof groups].push(letter);
      }
    });

    return groups;
  }, [filteredLetters]);

  const getStatusIcon = (status: Letter['status']) => {
    switch (status) {
      case 'ready':
        return <CheckCircle className="text-success" size={18} />;
      case 'scheduled':
        return <Clock className="text-warning" size={18} />;
      case 'opened':
        return <Eye className="text-info" size={18} />;
      case 'locked':
        return <Archive className="text-muted" size={18} />;
      default:
        return <Mail size={18} />;
    }
  };

  const getStatusColor = (status: Letter['status']) => {
    switch (status) {
      case 'ready':
        return 'bg-success text-white';
      case 'scheduled':
        return 'bg-warning text-white';
      case 'opened':
        return 'bg-info text-white';
      case 'locked':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const handleSelectLetter = (letterId: string) => {
    setSelectedLetters(prev =>
      prev.includes(letterId)
        ? prev.filter(id => id !== letterId)
        : [...prev, letterId]
    );
  };

  const handleDeleteSelected = () => {
    selectedLetters.forEach(id => onDeleteLetter(id));
    setSelectedLetters([]);
  };

  const LetterCard = ({ letter }: { letter: Letter }) => {
    const isSelected = selectedLetters.includes(letter.id);
    const deliveryDate = dayjs(letter.delivery_date);
    const isToday = deliveryDate.isSame(dayjs(), 'day');
    const isPast = deliveryDate.isBefore(dayjs());
    
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, x: -100, scale: 0.95 }}
        whileHover={{ 
          scale: 1.02, 
          y: -4,
          boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
        }}
        whileTap={{ scale: 0.98 }}
        className={`card mb-4 cursor-pointer bg-white/80 dark:bg-dark-surface/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-pastel-pink-200 dark:border-pastel-purple-800 ${isSelected ? 'ring-2 ring-primary shadow-2xl' : ''}`}
        onClick={() => onOpenLetter(letter)}
      >
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              handleSelectLetter(letter.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="mt-1"
          />

          {/* Letter Icon */}
          <div className={`p-4 rounded-xl shadow-md ${letter.status === 'ready' ? 'bg-gradient-to-br from-success to-emerald-400 text-white' : 'bg-gradient-to-br from-surface to-surface-hover'}`}>
            <motion.div
              animate={letter.status === 'ready' ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {getStatusIcon(letter.status)}
            </motion.div>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-lg text-text hover:text-primary transition-colors">{letter.title}</h3>
                {letter.tags && letter.tags.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {letter.tags.map((tag, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="text-xs px-3 py-1 bg-gradient-to-r from-pastel-pink-100 to-pastel-purple-100 dark:from-pastel-purple-900/30 dark:to-pastel-pink-900/30 text-primary rounded-full font-medium"
                      >
                        #{tag}
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(letter.status)}`}>
                {t(`inbox.letterStatus.${letter.status}`)}
              </span>
            </div>

            <p className="text-text-secondary line-clamp-2 mb-4 text-sm leading-relaxed">
              {letter.content}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <Calendar size={14} className="text-primary" />
                  {deliveryDate.format('MMM DD, YYYY')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {deliveryDate.format('HH:mm')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isToday && (
                  <motion.span
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="px-3 py-1 text-xs bg-gradient-to-r from-accent to-pink-400 text-white rounded-full font-medium shadow-md"
                  >
                    ✨ Today
                  </motion.span>
                )}
                {letter.is_encrypted && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-3 py-1 text-xs bg-gradient-to-r from-warning to-orange-400 text-white rounded-full font-medium shadow-md"
                  >
                    🔒 Encrypted
                  </motion.span>
                )}
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteConfirm(letter.id);
                  }}
                  className="btn-icon btn-sm hover:bg-error hover:bg-opacity-10 rounded-lg transition-colors"
                >
                  <Trash2 size={16} className="text-error" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation */}
        {showDeleteConfirm === letter.id && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 pt-4 border-t border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm mb-3">{t('inbox.confirmDelete')}</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onDeleteLetter(letter.id);
                  setShowDeleteConfirm(null);
                }}
                className="btn btn-sm btn-primary"
              >
                {t('common.delete')}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="btn btn-sm btn-secondary"
              >
                {t('common.cancel')}
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    );
  };

  // Empty state
  if (letters.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16"
      >
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          className="mb-8"
        >
          <InboxIcon size={80} className="text-primary heartbeat" />
        </motion.div>
        <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          {t('inbox.emptyTitle')}
        </h2>
        <p className="text-text-secondary text-lg mb-8 max-w-md text-center">
          {t('inbox.emptyMessage')}
        </p>
        <motion.button 
          onClick={onRefresh} 
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="btn-primary text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
        >
          ✨ {t('inbox.writeFirst')} ✨
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t('inbox.title')} 💌
          </h1>
          <p className="text-text-secondary text-lg">
            {filteredLetters.length} {t('inbox.letters')} 
            {filterStatus !== 'all' && ` (${t(`inbox.filter${filterStatus.charAt(0).toUpperCase()}${filterStatus.slice(1)}`)})`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0">
          {selectedLetters.length > 0 && (
            <button onClick={handleDeleteSelected} className="btn btn-secondary">
              <Trash2 size={18} />
              Delete {selectedLetters.length} selected
            </button>
          )}
          <button onClick={onRefresh} className="btn btn-primary">
            {t('common.refresh')}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('inbox.searchPlaceholder')}
            className="form-input pl-10 w-full"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
        </div>

        <div className="flex gap-2 flex-wrap">
          {(['all', 'scheduled', 'ready', 'opened', 'locked'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`btn btn-sm ${filterStatus === status ? 'btn-primary' : 'btn-secondary'}`}
            >
              {status === 'all' ? t('inbox.filterAll') : t(`inbox.filter${status.charAt(0).toUpperCase()}${status.slice(1)}`)}
              {status !== 'all' && (
                <span className="ml-2">
                  ({groupedLetters[status as keyof typeof groupedLetters]?.length || 0})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Letters List */}
      <AnimatePresence mode="popLayout">
        {filteredLetters.length > 0 ? (
          filteredLetters.map(letter => (
            <LetterCard key={letter.id} letter={letter} />
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <Search size={48} className="text-muted mx-auto mb-4" />
            <p className="text-text-secondary">{t('inbox.noResults')}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
