'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
  files: File[];
  setFiles: (files: File[]) => void;
  maxFiles?: number;
}

export default function ImageUpload({ files, setFiles, maxFiles = 10 }: ImageUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    
    const validFiles = acceptedFiles.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (!isValidType) setError('Invalid file type. Only JPG, PNG, and WEBP are allowed.');
      if (!isValidSize) setError('File size too large. Max 5MB per image.');
      
      return isValidType && isValidSize;
    });

    if (files.length + validFiles.length > maxFiles) {
      setError(`You can only upload up to ${maxFiles} images.`);
      return;
    }

    setFiles([...files, ...validFiles]);
  }, [files, setFiles, maxFiles]);

  const removeFile = (index: number) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: maxFiles - files.length
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-orange-500 bg-orange-500/10' : 'border-zinc-800 hover:border-orange-500/50 hover:bg-zinc-900/50'}`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-zinc-500 mb-4" />
        <p className="text-zinc-300 font-medium">
          {isDragActive ? 'Drop the images here' : 'Drag & drop images here, or click to select'}
        </p>
        <p className="text-zinc-500 text-sm mt-1">
          Support JPG, PNG, WEBP (Max 5MB each)
        </p>
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {files.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {files.map((file, index) => {
            const previewUrl = URL.createObjectURL(file);
            return (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden group border border-zinc-800">
                <Image
                  src={previewUrl}
                  alt={`Preview ${index}`}
                  fill
                  className="object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-red-500 rounded-full text-white transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
