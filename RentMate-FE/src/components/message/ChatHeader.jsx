import React from 'react';

/**
 * ChatHeader - Header for the chat window showing selected user info
 */
const ChatHeader = ({ selectedUser, onClearSelection }) => {
  return (
    <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white min-h-[80px]">
      <div className="flex items-center gap-3">
        <div
          className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium overflow-hidden ${
            selectedUser ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
          }`}
        >
          {selectedUser ? (
            selectedUser.avatarUrl ? (
              <img
                src={selectedUser.avatarUrl}
                alt={selectedUser.fullName || selectedUser.email}
                className="h-full w-full object-cover"
              />
            ) : (
              (selectedUser.fullName
                ? selectedUser.fullName.charAt(0)
                : selectedUser.email.charAt(0)
              ).toUpperCase()
            )
          ) : (
            '—'
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {selectedUser ? selectedUser.fullName || 'No name' : ' '}
          </p>
          <p className="text-xs text-gray-500">{selectedUser ? selectedUser.email : ' '}</p>
        </div>
      </div>

      {selectedUser ? (
        <button
          onClick={onClearSelection}
          className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        >
          <span className="text-lg leading-none">✕</span>
        </button>
      ) : (
        <div className="w-8 h-8" aria-hidden="true" />
      )}
    </div>
  );
};

export default ChatHeader;
