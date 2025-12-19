import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import { SearchIcon } from '../components/common/GeneralIcon';
import { profileService } from '../services/profileService';
import { getUser } from '../utils/storage';
import {useMessage} from "../hooks/useMessage";

const Message = () => {
  const toast = useToast();

  const {
    messages,
    connected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendPrivateMessage,
    loadChatHistory,
    conversationPartners,
    unreadCounts,
    clearUnread,
  } = useMessage();

  const [receiverEmail, setReceiverEmail] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [incomingEmail, setIncomingEmail] = useState(null);

  const location = useLocation();
  const messagesEndRef = useRef(null);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedUser]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await profileService.searchUserByEmail(searchQuery.trim());
      const users = Array.isArray(results) ? results : [results];
      setSearchResults(users);
      setSearchQuery('');
    } catch (error) {
      console.error('Search error:', error);
      toast.error('User not found. Please check the email address.');
      setSearchResults([]);
    }
  };

  const handleSelectUser = async (user) => {
    setSelectedUser(user);
    setReceiverEmail(user.email);
    setSearchResults([]);
    setSearchQuery('');
    setIsLoading(true);
    clearUnread(user.email);
  };

  
  useEffect(() => {
    if (selectedUser && unreadCounts[selectedUser.email] > 0) {
      clearUnread(selectedUser.email);
    }
  }, [messages, selectedUser, unreadCounts, clearUnread]);

  // Handle incoming navigation (e.g. from Profile page)
  useEffect(() => {
    const emailFromState = location.state?.targetEmail;
    const emailFromQuery = new URLSearchParams(location.search || '').get('email');
    const target = emailFromState || emailFromQuery;
    if (target) {
      setIncomingEmail(target);
    }
  }, [location.state, location.search]);


  useEffect(() => {
    if (!incomingEmail) return;

    let cancelled = false;

    const selectUserByEmail = async () => {
      const existing = conversationPartners.find((p) => p.email === incomingEmail);

      if (existing) {
        handleSelectUser(existing);
        if (!cancelled) setIncomingEmail(null);
        return;
      }

      try {
        const result = await profileService.searchUserByEmail(incomingEmail);
        const user = Array.isArray(result) ? result[0] : result;
        if (user && !cancelled) {
          handleSelectUser(user);
        }
      } catch (err) {
        console.error('Failed to preselect user by email:', err);
      } finally {
        if (!cancelled) setIncomingEmail(null);
      }
    };

    selectUserByEmail();

    return () => {
      cancelled = true;
    };
  }, [incomingEmail, conversationPartners]);

  // Load history when user selected
  useEffect(() => {
    if (selectedUser?.email) {
      let isActive = true;

      setIsLoading(true);
      loadChatHistory(selectedUser.email)
        .catch((error) => {
          console.error('Failed to load chat history:', error);
        })
        .finally(() => {
          if (isActive) setIsLoading(false);
        });

      return () => {
        isActive = false;
      };
    }
  }, [selectedUser?.email, loadChatHistory]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !receiverEmail.trim()) return;
    sendPrivateMessage(receiverEmail, messageInput);
    setMessageInput('');
  };

  const connectionLabel = connected
    ? 'Connected'
    : isConnecting
      ? 'Connecting...'
      : 'Disconnected';

  const connectionColor = connected
    ? 'bg-green-500'
    : isConnecting
      ? 'bg-yellow-400'
      : 'bg-red-400';

  return (
    <AppLayout>
      <div className="w-full h-[calc(100vh-80px)] px-6 py-4">
        <div className="w-full h-full flex gap-5">
          {/* LEFT COLUMN */}
          <div className="min-w-[320px] w-[360px] max-w-[420px] flex flex-col bg-white rounded-3xl shadow-md border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-gray-900 leading-tight">
                    Messages
                  </h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className={`inline-flex h-2.5 w-2.5 rounded-full ${connectionColor}`} />
                    <span className="text-xs font-medium text-gray-500">
                      {connectionLabel}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  className="px-4 py-2 text-xs rounded-full shadow-sm"
                  onClick={connected ? disconnect : connect}
                >
                  {connected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </div>

            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <form onSubmit={handleSearch} className="relative">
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
                        onClick={() => handleSelectUser(user)}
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

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto bg-gray-50">
              {conversationPartners.length > 0 ? (
                conversationPartners.map((partner) => (
                  <button
                    key={partner.userId || partner.email}
                    onClick={() => handleSelectUser(partner)}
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
                ))
              ) : (
                <div className="px-4 py-8 text-center">
                  <p className="text-xs text-gray-400">No conversations yet</p>
                  <p className="text-xs text-gray-400 mt-1">Search for a user to start chatting</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex-1 min-w-0 flex flex-col bg-white rounded-3xl shadow-md border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-white min-h-[80px]">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium overflow-hidden ${
                  selectedUser ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {selectedUser ? (
                    selectedUser.avatarUrl ? (
                      <img
                        src={selectedUser.avatarUrl}
                        alt={selectedUser.fullName || selectedUser.email}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (selectedUser.fullName ? selectedUser.fullName.charAt(0) : selectedUser.email.charAt(0)).toUpperCase()
                    )
                  ) : (
                    '—'
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedUser ? (selectedUser.fullName || 'No name') : ' '}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedUser ? selectedUser.email : ' '}
                  </p>
                </div>
              </div>

              {selectedUser ? (
                <button
                  onClick={() => {
                    setSelectedUser(null);
                    setReceiverEmail('');
                  }}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                >
                  <span className="text-lg leading-none">✕</span>
                </button>
              ) : (
                <div className="w-8 h-8" aria-hidden="true" />
              )}
            </div>

            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 px-4 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex-1 bg-gray-50 px-4 py-4 overflow-y-auto space-y-3">
              {!selectedUser ? (
                <p className="text-sm text-gray-400 text-center mt-16">
                  Search for a user to start chatting
                </p>
              ) : isLoading ? (
                <p className="text-sm text-gray-400 text-center mt-16">
                  Loading chat history...
                </p>
              ) : (() => {
                const currentUser = getUser();
                const currentUserEmail = currentUser?.email;

                const filteredMessages = messages
                  .filter((msg) =>
                    (msg.receiverEmail === selectedUser.email && msg.senderEmail === currentUserEmail) ||
                    (msg.senderEmail === selectedUser.email && msg.receiverEmail === currentUserEmail)
                  )
                  .sort((a, b) => {
                    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                    return timeA - timeB;
                  });

                return filteredMessages.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center mt-16">
                    No messages yet. Send your first message.
                  </p>
                ) : (
                  filteredMessages.map((msg, index) => {
                    const isFromSelectedUser = msg.senderEmail === selectedUser.email;

                    return (
                      <div
                        key={msg.id || `${msg.senderEmail}-${msg.receiverEmail}-${msg.createdAt}-${index}`}
                        className={`flex ${isFromSelectedUser ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-md px-4 py-2 rounded-2xl text-sm shadow-sm ${
                            isFromSelectedUser
                              ? 'bg-white text-gray-900 rounded-bl-sm border border-gray-200'
                              : 'bg-gradient-to-r from-primary-500 to-primary-700 text-white rounded-br-sm'
                          }`}
                        >
                          <p>{msg.content}</p>
                          <p className="mt-1 text-[10px] opacity-70">
                            {isFromSelectedUser ? (selectedUser.fullName || selectedUser.email) : 'You'} ·{' '}
                            {msg.createdAt
                              ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                              : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })
                );
              })()}

              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-gray-200 px-4 py-3 bg-white flex items-center gap-3"
            >
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />

              <Button
                type="submit"
                className="h-10 w-10 rounded-full p-0 flex items-center justify-center"
                disabled={!connected || isConnecting || !selectedUser}
                loading={isConnecting}
              >
                <span className="sr-only">Send</span>
                <span className="text-lg">➤</span>
              </Button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Message;
