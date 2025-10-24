import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageUploadProps {
  files: File[];
  onUpload: (files: FileList) => void;
  onRemove: (index: number) => void;
  maxFiles?: number;
}

export function ImageUpload({ files, onUpload, onRemove, maxFiles = 3 }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-4">
      {/* Upload area */}
      {files.length < maxFiles && (
        <div
          onClick={handleClick}
          className="border-2 border-dashed border-pastel-purple rounded-xl p-8 text-center cursor-pointer hover:bg-pastel-purple hover:bg-opacity-5 transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleChange}
            className="hidden"
            max={maxFiles - files.length}
          />
          <Upload className="w-12 h-12 text-pastel-purple mx-auto mb-3" />
          <p className="text-gray-700 font-medium mb-1">
            Click to upload images
          </p>
          <p className="text-sm text-gray-500">
            JPG, PNG, GIF, WebP up to 10MB each
          </p>
          <p className="text-sm text-pastel-purple mt-2">
            {maxFiles - files.length} slot{maxFiles - files.length !== 1 ? 's' : ''} available
          </p>
        </div>
      )}

      {/* Preview grid */}
      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <AnimatePresence>
            {files.map((file, index) => (
              <motion.div
                key={`${file.name}-${index}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative group"
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  {file.type.startsWith('image/') ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover"
                      onLoad={(e) => URL.revokeObjectURL(e.currentTarget.src)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* Overlay with file info */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity rounded-lg flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <p className="text-white text-xs mt-2 opacity-0 group-hover:opacity-100 transition-opacity px-2 text-center truncate max-w-full">
                    {file.name}
                  </p>
                  <p className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* File count */}
      {files.length > 0 && (
        <p className="text-sm text-gray-500">
          {files.length} image{files.length !== 1 ? 's' : ''} selected • 
          Total size: {formatFileSize(files.reduce((acc, f) => acc + f.size, 0))}
        </p>
      )}
    </div>
  );
}
