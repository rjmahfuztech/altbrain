import React from 'react';
import { MessageBubble } from './MessageBubble';

export function MessageList({ messages, onRegenerate }) {
  return (
    <div className="flex flex-col w-full">
      {messages.map((msg, index) => (
        <MessageBubble
          key={msg.id}
          msg={msg}
          isLast={index === messages.length - 1}
          onRegenerate={onRegenerate}
        />
      ))}
    </div>
  );
}
