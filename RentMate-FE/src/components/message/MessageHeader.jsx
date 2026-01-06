import React from 'react';
import Button from '../common/Button';

/**
 * MessageHeader - Header for the message panel showing connection status
 */
const MessageHeader = ({ connected, isConnecting, onConnect, onDisconnect }) => {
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
    <div className="px-5 py-4 border-b border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-gray-900 leading-tight">Messages</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className={`inline-flex h-2.5 w-2.5 rounded-full ${connectionColor}`} />
            <span className="text-xs font-medium text-gray-500">{connectionLabel}</span>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="px-4 py-2 text-xs rounded-full shadow-sm"
          onClick={connected ? onDisconnect : onConnect}
        >
          {connected ? 'Disconnect' : 'Connect'}
        </Button>
      </div>
    </div>
  );
};

export default MessageHeader;
