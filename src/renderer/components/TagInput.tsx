import React, { useState, KeyboardEvent } from 'react';
import { X, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
}

export function TagInput({ tags, onChange, placeholder = 'Add a tag...', maxTags = 10 }: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions] = useState([
    'Personal', 'Goals', 'Dreams', 'Memories', 'Reflection',
    'Birthday', 'Anniversary', 'New Year', 'Milestone', 'Gratitude',
    'Love', 'Family', 'Friends', 'Career', 'Travel'
  ]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && inputValue === '' && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = () => {
    const tag = inputValue.trim();
    if (tag && !tags.includes(tag) && tags.length < maxTags) {
      onChange([...tags, tag]);
      setInputValue('');
    }
  };

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  const addSuggestion = (suggestion: string) => {
    if (!tags.includes(suggestion) && tags.length < maxTags) {
      onChange([...tags, suggestion]);
    }
  };

  const filteredSuggestions = suggestions.filter(
    s => !tags.includes(s) && s.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 p-3 min-h-[48px] border-2 border-pastel-purple rounded-xl focus-within:ring-4 focus-within:ring-pastel-purple focus-within:ring-opacity-30 transition-all">
        <AnimatePresence>
          {tags.map((tag, index) => (
            <motion.div
              key={tag}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-pastel-purple to-pastel-pink text-white text-sm rounded-full"
            >
              <Tag className="w-3 h-3" />
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(index)}
                className="ml-1 hover:bg-white hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] outline-none bg-transparent placeholder-gray-400"
          disabled={tags.length >= maxTags}
        />
      </div>

      {/* Suggestions */}
      {inputValue && filteredSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Suggestions:</span>
          {filteredSuggestions.slice(0, 5).map(suggestion => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addSuggestion(suggestion)}
              className="px-3 py-1 text-xs bg-pastel-purple bg-opacity-10 text-pastel-purple rounded-full hover:bg-opacity-20 transition-colors"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Tag limit indicator */}
      {tags.length > 0 && (
        <p className="text-xs text-gray-500">
          {tags.length}/{maxTags} tags
        </p>
      )}
    </div>
  );
}
