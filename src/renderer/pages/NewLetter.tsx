import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Lock, Tag, Image, Bold, Italic, Underline, List, Quote, Smile } from 'lucide-react';
import { Letter } from '../../shared/types/letter';
import dayjs from 'dayjs';
import { RichTextEditor } from '../components/RichTextEditor';
import { DatePicker } from '../components/DatePicker';
import { TagInput } from '../components/TagInput';
import { ImageUpload } from '../components/ImageUpload';
import { EmojiPicker } from '../components/EmojiPicker';

interface NewLetterProps {
  onSubmit: (letter: Omit<Letter, 'id' | 'created_at' | 'status'>) => void;
  onCancel: () => void;
}

export function NewLetter({ onSubmit, onCancel }: NewLetterProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const templates = [
    { id: 'one-year', label: 'One Year From Now', days: 365 },
    { id: 'five-years', label: 'Five Years Ahead', days: 1825 },
    { id: 'birthday', label: 'Next Birthday', days: null },
    { id: 'new-year', label: 'New Year', days: null },
    { id: 'custom', label: 'Custom Date', days: null }
  ];

  const contentTemplates = {
    'one-year': `Dear Future Me,

As I write this, a year stretches ahead like an unwritten story. I wonder what chapters you've completed, what adventures you've had, and what lessons you've learned.

Right now, my biggest dreams are...
The challenges I'm facing include...
What I hope you remember is...

With love and curiosity,
Past Me`,
    'five-years': `Dear Me in Five Years,

It's hard to imagine where life will take us in five years, but I'm excited to find out. 

By the time you read this, I hope you've...
I wonder if you still...
The most important thing I want you to remember about this time is...

See you in the future,
Your younger self`,
    'birthday': `Dear Birthday Me,

Happy Birthday! Another year around the sun, another year of growth and experiences.

I hope this year brought you...
My birthday wish for you is...
Never forget that...

Celebrate yourself today,
Past You`,
    'new-year': `Dear New Year Me,

As this year begins, I'm filled with hope and determination.

My resolutions and goals are...
What I'm leaving behind...
What I'm embracing...

Here's to new beginnings,
Past Me`
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);

    if (templateId in contentTemplates) {
      setContent(contentTemplates[templateId as keyof typeof contentTemplates]);
    }

    const template = templates.find(t => t.id === templateId);
    if (template?.days) {
      setDeliveryDate(dayjs().add(template.days, 'days').format('YYYY-MM-DD'));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !deliveryDate) {
      alert('Please fill in all required fields');
      return;
    }

    const letter: Omit<Letter, 'id' | 'created_at' | 'status'> = {
      title: title.trim(),
      content: content.trim(),
      delivery_date: deliveryDate,
      tags,
      is_encrypted: isEncrypted,
      attachments: [] // Attachments will be handled separately
    };

    onSubmit(letter);
  };

  const handleImageUpload = (files: FileList) => {
    const newFiles = Array.from(files).filter(file => {
      // Validate file type and size
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!validTypes.includes(file.type)) {
        alert(`${file.name} is not a valid image type`);
        return false;
      }
      
      if (file.size > maxSize) {
        alert(`${file.name} exceeds the 10MB size limit`);
        return false;
      }
      
      return true;
    });

    setAttachments(prev => [...prev, ...newFiles].slice(0, 3)); // Max 3 attachments
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const insertEmoji = (emoji: string) => {
    setContent(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-surface via-surface-secondary to-surface">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent mb-4 font-display">
              ✨ Write a Letter ✨
            </h1>
            <p className="text-xl text-text-secondary font-handwriting">
              Share your thoughts with your future self 💕
            </p>
          </motion.div>

          {/* Template Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <label className="label text-lg font-semibold text-text mb-4 block">Choose a template or start fresh</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {templates.map((template, index) => (
                <motion.button
                  key={template.id}
                  type="button"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleTemplateSelect(template.id)}
                  className={`p-4 rounded-2xl border-2 transition-all duration-300 shadow-lg hover:shadow-xl ${
                    selectedTemplate === template.id
                      ? 'border-primary bg-gradient-to-br from-primary to-secondary text-white shadow-2xl'
                      : 'border-border bg-surface hover:border-primary hover:shadow-xl'
                  }`}
                >
                  <span className="text-sm font-medium">{template.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-6"
          >
            <label className="label text-lg font-semibold text-text mb-2 block">Letter Title *</label>
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your letter a meaningful title... 💕"
              className="w-full px-4 py-3 bg-surface border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all duration-200 text-text placeholder-text-secondary"
              required
            />
          </motion.div>

          {/* Delivery Date */}
          <div className="mb-6">
            <label className="label">
              <Calendar className="inline w-4 h-4 mr-1" />
              Delivery Date *
            </label>
            <DatePicker
              value={deliveryDate}
              onChange={setDeliveryDate}
              min={dayjs().add(1, 'day').format('YYYY-MM-DD')}
            />
            {deliveryDate && (
              <p className="text-sm text-text-secondary mt-2">
                Your letter will be delivered {dayjs(deliveryDate).fromNow()}
              </p>
            )}
          </div>

          {/* Content */}
          <div className="mb-6">
            <label className="label">Letter Content *</label>
            <div className="border-2 border-primary rounded-xl overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center gap-2 p-3 border-b border-primary border-opacity-20 bg-primary bg-opacity-10">
                <button type="button" className="p-2 hover:bg-surface rounded" aria-label="Bold text">
                  <Bold className="w-4 h-4" />
                </button>
                <button type="button" className="p-2 hover:bg-surface rounded" aria-label="Italic text">
                  <Italic className="w-4 h-4" />
                </button>
                <button type="button" className="p-2 hover:bg-surface rounded" aria-label="Underline text">
                  <Underline className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-primary bg-opacity-30 mx-1" />
                <button type="button" className="p-2 hover:bg-surface rounded" aria-label="Bullet list">
                  <List className="w-4 h-4" />
                </button>
                <button type="button" className="p-2 hover:bg-surface rounded" aria-label="Quote">
                  <Quote className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-primary bg-opacity-30 mx-1" />
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 hover:bg-surface rounded"
                  aria-label="Add emoji"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>

              {/* Editor */}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Pour your heart out... What do you want your future self to know?"
                className="w-full p-4 min-h-[400px] resize-none focus:outline-none bg-surface text-text handwriting text-lg"
                required
              />

              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="absolute z-10 mt-1">
                  <EmojiPicker onSelect={insertEmoji} onClose={() => setShowEmojiPicker(false)} />
                </div>
              )}
            </div>
            <p className="text-sm text-text-secondary mt-2">
              {content.length} characters • ~{Math.ceil(content.split(' ').length / 200)} min read
            </p>
          </div>

          {/* Tags */}
          <div className="mb-6">
            <label className="label">
              <Tag className="inline w-4 h-4 mr-1" />
              Tags (optional)
            </label>
            <TagInput
              tags={tags}
              onChange={setTags}
              placeholder="Add tags to organize your letters..."
            />
          </div>

          {/* Attachments */}
          <div className="mb-6">
            <label className="label">
              <Image className="inline w-4 h-4 mr-1" />
              Image Attachments (max 3)
            </label>
            <ImageUpload
              files={attachments}
              onUpload={handleImageUpload}
              onRemove={removeAttachment}
              maxFiles={3}
            />
          </div>

          {/* Encryption */}
          <div className="mb-8">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isEncrypted}
                onChange={(e) => setIsEncrypted(e.target.checked)}
                className="w-5 h-5 text-primary rounded focus:ring-primary"
              />
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                <span className="font-medium">Encrypt this letter</span>
              </div>
            </label>
            {isEncrypted && (
              <p className="text-sm text-text-secondary mt-2 ml-8">
                Your letter will be encrypted with a passphrase. You'll need to enter it to open the letter.
              </p>
            )}
          </div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex gap-4 justify-end mt-8"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onCancel}
              className="px-8 py-3 bg-surface border-2 border-border text-text rounded-xl font-semibold hover:bg-surface-hover transition-all duration-200"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Seal & Schedule
            </motion.button>
          </motion.div>
        </motion.div>
      </form>
    </div>
  );
}
