import { useState } from 'react';
import { useMessage } from '../../context/MessageContext';
import AppLayout from '../../components/common/AppLayout';
import Button from '../../components/common/Button';

const Message = () => {
  const {
    messages,
    connected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendPrivateMessage,
  } = useMessage();

  const [receiverEmail, setReceiverEmail] = useState('');
  const [messageInput, setMessageInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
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
      {/* full width, full height (viewport minus navbar). Adjust 80px if navbar height differs */}
      <div className="w-full h-[calc(100vh-80px)] px-6 py-4">
        {/* main card */}
        <div className="w-full h-full bg-white rounded-2xl shadow-lg flex overflow-hidden">
          {/* LEFT COLUMN – Conversations + dev tools */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col bg-gray-50">
            {/* Header + dev tools */}
            <div className="px-4 py-3 border-b border-gray-200 space-y-2 bg-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Messages
                  </h2>
                  <span
                    className={`inline-flex h-2 w-2 rounded-full ${connectionColor}`}
                  />
                  <span className="text-[11px] font-medium text-gray-500">
                    {connectionLabel}
                  </span>
                </div>
              </div>

              {/* Dev-only section: receiver email + connect */}
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={receiverEmail}
                  onChange={(e) => setReceiverEmail(e.target.value)}
                  placeholder="Dev: receiver email"
                  className="flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="px-3 py-1 text-xs"
                  onClick={connected ? disconnect : connect}
                >
                  {connected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
              <p className="text-[10px] text-gray-400">
                Dev only – set receiver & connect here. Remove for production.
              </p>
            </div>

            {/* Search */}
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400 text-xs">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full rounded-full border border-gray-300 bg-white pl-8 pr-3 py-2 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* Conversation list (static stub) */}
            <div className="flex-1 overflow-y-auto bg-gray-50">
              <button className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-100 focus:outline-none">
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-medium text-gray-700">
                  JD
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    John Doe
                  </p>
                  <p className="text-xs text-gray-500 truncate">...</p>
                </div>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN – Active chat */}
          <div className="flex-1 flex flex-col bg-white">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-medium text-gray-700">
                  JD
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    John Doe
                  </p>
                  <p className="text-xs text-green-600">Online</p>
                </div>
              </div>
              <button className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100">
                <span className="text-lg leading-none">⋯</span>
              </button>
            </div>

            {/* Error banner */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 px-4 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            {/* Messages area */}
            <div className="flex-1 bg-gray-50 px-4 py-4 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <p className="text-sm text-gray-400 text-center mt-16">
                  No messages yet. Connect and send your first message.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.direction === 'outgoing'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-md px-4 py-2 rounded-2xl text-sm shadow-sm ${
                        msg.direction === 'outgoing'
                          ? 'bg-gradient-to-r from-primary-500 to-primary-700 text-white rounded-br-sm'
                          : 'bg-white text-gray-900 rounded-bl-sm border border-gray-200'
                      }`}
                    >
                      <p>{msg.content}</p>
                      <p className="mt-1 text-[10px] opacity-70">
                        {msg.direction === 'outgoing' ? 'You' : 'Them'} ·{' '}
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input bar */}
            <form
              onSubmit={handleSend}
              className="border-t border-gray-200 px-4 py-3 bg-white flex items-center gap-3"
            >
              <button
                type="button"
                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                📎
              </button>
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
                disabled={!connected || isConnecting}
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
