import React from 'react';
import { SearchIcon } from '../common/GeneralIcon';

/**
 * UserSearchDropdown - Search input with dropdown results for finding users
 * Used in the Message page to search for users by email
 */
const UserSearchDropdown = ({
  searchQuery,
  setSearchQuery,
  searchResults,
  onSearch,
  onSelectUser,
}) => {
  return (
    <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
      <form onSubmit={onSearch} className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400 text-xs">
          <SearchIcon className="h-4 w-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by email..."
          className="w-full rounded-full border border-gray-300 bg-white pl-8 pr-3 py-2 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        {searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((user) => (
              <button
                key={user.userId || user.email}
                type="button"
                onClick={() => onSelectUser(user)}
                className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-100 focus:outline-none"
              >
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-medium text-white overflow-hidden">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName || user.email}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (user.fullName ? user.fullName.charAt(0) : user.email.charAt(0)).toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user.fullName || 'No name'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

export default UserSearchDropdown;
