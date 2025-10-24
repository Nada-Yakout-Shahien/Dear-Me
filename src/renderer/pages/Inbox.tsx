import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, RefreshCw, Mail, Lock, CheckCircle, Clock, Tag } from 'lucide-react';
import { Letter, LetterFilter } from '../../shared/types/letter';
import { LetterCard } from '../components/LetterCard';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface InboxProps {
  letters: Letter[];
  onOpenLetter: (letter: Letter) => void;
  onDeleteLetter: (id: string) => void;
  onRefresh: () => void;
}

export function Inbox({ letters, onOpenLetter, onDeleteLetter, onRefresh }: InboxProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<Letter['status'] | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'title'>('date');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Extract unique tags from all letters
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    letters.forEach(letter => {
      letter.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [letters]);

  // Filter and sort letters
  const filteredLetters = useMemo(() => {
    let filtered = [...letters];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(letter =>
        letter.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        letter.content?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(letter => letter.status === selectedStatus);
    }

    // Filter by tag
    if (selectedTag !== 'all') {
      filtered = filtered.filter(letter => 
        letter.tags?.includes(selectedTag)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.delivery_date).getTime() - new Date(a.delivery_date).getTime();
      } else {
        return a.title.localeCompare(b.title);
      }
    });

    return filtered;
  }, [letters, searchQuery, selectedStatus, selectedTag, sortBy]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const getStatusIcon = (status: Letter['status']) => {
    switch (status) {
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

  const getStatusColor = (status: Letter['status']) => {
    switch (status) {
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

  return (
    <div className="h-full flex flex-col bg-white bg-opacity-90">
      {/* Header */}
      <div className="p-6 border-b border-pastel-purple border-opacity-20">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold gradient-text serif">Letter Inbox</h1>
          <button
            onClick={handleRefresh}
            className={`p-2 rounded-full hover:bg-pastel-purple hover:bg-opacity-20 transition-colors ${
              isRefreshing ? 'animate-spin' : ''
            }`}
          >
            <RefreshCw className="w-5 h-5 text-pastel-purple" />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search letters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Status filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="px-4 py-2 border-2 border-pastel-purple rounded-lg focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="locked">Locked</option>
              <option value="ready">Ready</option>
              <option value="opened">Opened</option>
            </select>

            {/* Tag filter */}
            {allTags.length > 0 && (
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="px-4 py-2 border-2 border-pastel-purple rounded-lg focus:outline-none"
              >
                <option value="all">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            )}

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 border-2 border-pastel-purple rounded-lg focus:outline-none"
            >
              <option value="date">Sort by Date</option>
              <option value="title">Sort by Title</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mt-4">
          <div className="text-sm text-gray-600">
            <span className="font-semibold">{filteredLetters.length}</span> letters
          </div>
          {selectedStatus !== 'all' && (
            <div className="text-sm text-gray-600">
              Filtered by: <span className={`status-badge ${getStatusColor(selectedStatus as Letter['status'])}`}>
                {selectedStatus}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Letters List */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredLetters.length === 0 ? (
          <div className="text-center py-12">
            <Mail className="w-16 h-16 text-pastel-purple mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No letters found</h3>
            <p className="text-gray-500">
              {searchQuery || selectedStatus !== 'all' || selectedTag !== 'all'
                ? 'Try adjusting your filters'
                : 'Start writing your first letter!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredLetters.map((letter, index) => (
                <motion.div
                  key={letter.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <LetterCard
                    letter={letter}
                    onOpen={() => onOpenLetter(letter)}
                    onDelete={() => onDeleteLetter(letter.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
