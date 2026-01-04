import React from 'react';

/**
 * ConversationList - Displays the list of conversation partners
 * Used in the Message page sidebar
 */
const ConversationList = ({
  conversationPartners,
  selectedUser,
  unreadCounts,
  onSelectUser,
}) => {
  if (!conversationPartners.length) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-xs text-gray-400">No conversations yet</p>
        <p className="text-xs text-gray-400 mt-1">Search for a user to start chatting</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      {conversationPartners.map((partner) => (
        <button
          key={partner.userId || partner.email}
          onClick={() => onSelectUser(partner)}
          className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-100 focus:outline-none ${
            selectedUser?.email === partner.email ? 'bg-primary-50 border-l-4 border-primary-500' : ''
          }`}
        >
          <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-medium text-white flex-shrink-0 relative">
            {partner.avatarUrl ? (
              <img
                src={partner.avatarUrl}
                alt={partner.fullName || partner.email}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              partner.fullName
                ? partner.fullName.charAt(0).toUpperCase()
                : partner.email.charAt(0).toUpperCase()
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {partner.fullName || 'No name'}
              </p>

              {unreadCounts[partner.email] > 0 && (
                <span className="ml-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                  {unreadCounts[partner.email] > 99 ? '99+' : unreadCounts[partner.email]}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">{partner.email}</p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default ConversationList;
