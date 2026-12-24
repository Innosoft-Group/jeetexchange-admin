import React from 'react';

const IsEditing = () => {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
      <div className="flex items-start gap-3">
        <svg className="h-5 w-5 text-yellow-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        <div>
          <h3 className="text-sm font-semibold text-yellow-800">
            Editing Disabled - Bonus is Active
          </h3>
          <div className="mt-1 text-sm text-yellow-700">
            <p className="mt-1 text-sm text-yellow-700">
              Turn off the "Enable Joining Bonus" toggle above to edit configuration. After making
              your changes, turn it back on to make the bonus active for users.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IsEditing;
