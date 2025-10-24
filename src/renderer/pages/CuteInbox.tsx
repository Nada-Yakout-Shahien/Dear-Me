import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Calendar, Clock, Search, Filter,
  Trash2, Eye, Archive, Star, ChevronRight,
  InboxIcon, Send, CheckCircle, Heart, Crown
} from 'lucide-react';
import { Letter } from '../../shared/types/letter';
import { useTranslation } from '../hooks/useTranslation';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface CuteInboxProps {
  letters: Letter[];
  onOpenLetter: (letter: Letter) => void;
  onDeleteLetter: (letterId: string) => void;
  onRefresh: () => void;
}

export function CuteInbox({ letters, onOpenLetter, onDeleteLetter, onRefresh }: CuteInboxProps) {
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
        return <CheckCircle className="text-success-500" size={18} />;
      case 'scheduled':
        return <Clock className="text-warning-500" size={18} />;
      case 'opened':
        return <Eye className="text-primary-500" size={18} />;
      case 'locked':
        return <Archive className="text-muted" size={18} />;
      default:
        return <Mail size={18} />;
    }
  };

  const getStatusColor = (status: Letter['status']) => {
    switch (status) {
      case 'ready':
        return 'bg-success-500 text-white';
      case 'scheduled':
        return 'bg-warning-500 text-white';
      case 'opened':
        return 'bg-primary-500 text-white';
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

  const CuteLetterCard = ({ letter }: { letter: Letter }) => {
    const isSelected = selectedLetters.includes(letter.id);
    const deliveryDate = dayjs(letter.delivery_date);
    const isToday = deliveryDate.isSame(dayjs(), 'day');
    const isPast = deliveryDate.isBefore(dayjs());

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -100 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`card mb-4 cursor-pointer transition-all duration-200 ${
          isSelected ? 'ring-2 ring-primary-500 shadow-cute-lg' : ''
        } ${letter.status === 'ready' ? 'hover:shadow-cute-lg' : ''}`}
        onClick={() => onOpenLetter(letter)}
      >
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                handleSelectLetter(letter.id);
              }}
              onClick={(e) => e.stopPropagation()}
              className="mt-1 w-4 h-4 rounded border-2 border-border focus:border-primary-500"
            />
            <span className="sr-only">Select letter: {letter.title}</span>
          </label>

          {/* Letter Icon */}
          <div className={`p-3 rounded-cute-lg ${
            letter.status === 'ready'
              ? 'bg-success-50 dark:bg-success-900/20'
              : 'bg-surface'
          }`}>
            {getStatusIcon(letter.status)}
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="font-cute font-semibold text-lg mb-1">{letter.title}</h3>
                {letter.tags && letter.tags.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {letter.tags.map((tag, idx) => (
                      <span key={idx} className="text-xs px-2 py-1 bg-surface rounded-full text-muted font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className={`px-3 py-1 text-xs rounded-full font-medium ${getStatusColor(letter.status)}`}>
                {t(`inbox.letterStatus.${letter.status}`)}
              </span>
            </div>

            <p className="text-text-secondary line-clamp-2 mb-3 leading-relaxed">
              {letter.content}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {deliveryDate.format('MMM DD, YYYY')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {deliveryDate.format('HH:mm')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isToday && (
                  <span className="px-2 py-1 text-xs bg-accent-50 text-accent-600 rounded-full font-medium animate-pulse-cute">
                    Today
                  </span>
                )}
                {letter.is_encrypted && (
                  <span className="px-2 py-1 text-xs bg-warning-50 text-warning-600 rounded-full font-medium">
                    🔒 Encrypted
                  </span>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteConfirm(letter.id);
                  }}
                  className="btn-icon btn-sm hover:bg-error-50 hover:text-error-500 transition-colors"
                  title="Delete letter"
                >
                  <Trash2 size={16} />
                </button>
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
            <p className="text-sm mb-3 text-text-secondary">{t('inbox.confirmDelete')}</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onDeleteLetter(letter.id);
                  setShowDeleteConfirm(null);
                }}
                className="btn btn-sm bg-error-500 hover:bg-error-600 text-white"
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
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-24 h-24 rounded-full bg-gradient-cute flex items-center justify-center mb-6 animate-float"
        >
          <InboxIcon size={32} className="text-white" />
        </motion.div>
        <h2 className="text-2xl font-cute font-semibold mb-2">{t('inbox.emptyTitle')}</h2>
        <p className="text-text-secondary mb-6 text-center max-w-md">{t('inbox.emptyMessage')}</p>
        <button onClick={onRefresh} className="btn btn-primary btn-lg animate-bounce-cute">
          <Heart size={18} className="mr-2" />
          {t('inbox.writeFirst')}
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-cute font-bold mb-2">{t('inbox.title')}</h1>
          <p className="text-text-secondary">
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
            <Crown size={18} />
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
            className="form-input pl-10 w-full bg-surface border-border focus:border-primary-500"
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
            <CuteLetterCard key={letter.id} letter={letter} />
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

      {/* Mobile Action Bar */}
      <div className="lg:hidden mt-6 p-4 bg-surface rounded-cute-lg border border-border">
        <div className="flex justify-center gap-4">
          <button className="btn btn-primary btn-sm">
            <Mail size={16} className="mr-1" />
            All Letters ({letters.length})
          </button>
          <button className="btn btn-secondary btn-sm">
            <Crown size={16} className="mr-1" />
            Ready ({groupedLetters.ready.length})
          </button>
        </div>
      </div>
    </div>
  );
}
