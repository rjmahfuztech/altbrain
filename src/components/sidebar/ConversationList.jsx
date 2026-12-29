import React from 'react';
import { groupConversations } from '../../utils/helpers';
import { ConversationItem } from './ConversationItem';
import { Inbox } from 'lucide-react';

export function ConversationList({
  conversations,
  searchQuery,
  activeChatId,
  onSelect,
  onRename,
  onDelete,
  onCloseMobileSidebar,
}) {
  // Filter conversations based on search query (checking title or message content)
  const filteredConversations = conversations.filter((chat) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesTitle = chat.title.toLowerCase().includes(query);
    const matchesMessages = chat.messages.some((msg) =>
      msg.content.toLowerCase().includes(query)
    );
    return matchesTitle || matchesMessages;
  });

  if (filteredConversations.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center text-center p-6 select-none">
        <Inbox size={28} className="text-slate-400 dark:text-slate-500 mb-2 animate-bounce-delay-150" />
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {searchQuery ? 'No matching chats found' : 'No chats yet'}
        </p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[180px]">
          {searchQuery ? 'Try searching different terms' : 'Click "New Chat" above to start'}
        </p>
      </div>
    );
  }

  const groups = groupConversations(filteredConversations);

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;
    return (
      <div key={title} className="mb-4">
        <h3 className="px-5 mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
          {title}
        </h3>
        <div className="flex flex-col gap-0.5">
          {items.map((chat) => (
            <ConversationItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === activeChatId}
              onSelect={onSelect}
              onRename={onRename}
              onDelete={onDelete}
              onCloseMobileSidebar={onCloseMobileSidebar}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-grow overflow-y-auto py-4 select-none">
      {renderGroup('Today', groups.today)}
      {renderGroup('Yesterday', groups.yesterday)}
      {renderGroup('Previous 7 Days', groups.lastSevenDays)}
      {renderGroup('Older', groups.older)}
    </div>
  );
}
