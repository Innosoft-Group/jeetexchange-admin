import React from 'react';

const LoaderSpinner = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="w-5 h-5 border-2 border-transparent border-t-green3 rounded-full animate-spin"></div>
    </div>
  );
};

export default LoaderSpinner;
