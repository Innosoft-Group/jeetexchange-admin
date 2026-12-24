import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface BannerUploadProps {
  onFileSelect: (file: File) => void;
}

const BannerUpload: React.FC<BannerUploadProps> = ({ onFileSelect }) => {
  const [previewName, setPreviewName] = useState('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles[0]) {
      setPreviewName(acceptedFiles[0].name);
      onFileSelect(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  return (
    <div className="w-full">
      <label className="text-lg font-semibold">
        Upload Banner File (PNG, JPG, WEBP) <span className="text-red-500">*</span>
      </label>

      <div
        {...getRootProps()}
        className={`border-2 mt-3 border-green-500 rounded-xl h-[260px] flex flex-col justify-center items-center cursor-pointer transition
          ${isDragActive ? 'bg-green-50' : 'bg-white'}`}
      >
        <input {...getInputProps()} />

        {/* Icon */}
        <div className="text-gray-500 text-3xl mb-2">📷</div>

        {/* Upload Text */}
        <p className="text-lg font-medium text-center">
          {isDragActive ? 'Drop the file here...' : 'Click to upload or drag and drop'}
        </p>

        <p className="text-sm text-gray-500 mt-1">
          PNG, JPG, WEBP up to <b>10MB</b>{' '}
          <span className="text-blue-600 underline cursor-pointer">Browse</span>
        </p>

        {/* Button */}
        <button className="mt-4 px-6 py-2 bg-green-500 text-white rounded-lg font-semibold text-lg">
          Add Banner
        </button>

        {previewName && <p className="mt-2 text-gray-600 text-sm">Selected: {previewName}</p>}
      </div>
    </div>
  );
};

export default BannerUpload;
