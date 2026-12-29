import React, { useState } from 'react';
import { SidebarHeader } from './SidebarHeader';
import { SearchBar } from './SearchBar';
import { ConversationList } from './ConversationList';
import { SidebarFooter } from './SidebarFooter';

export function Sidebar({
  conversations,
  activeChatId,
  onSelect,
  onRename,
  onDelete,
  onNewChat,
  onOpenSettings,
  onOpenSystemPrompt,
  onCloseMobileSidebar,
  viewMode,
  setViewMode,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="flex flex-col h-full overflow-hidden select-none bg-slate-50 dark:bg-[#161618]">
      <SidebarHeader
        onNewChat={onNewChat}
        onCloseMobileSidebar={onCloseMobileSidebar}
      />
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
      />
      <ConversationList
        conversations={conversations}
        searchQuery={searchQuery}
        activeChatId={activeChatId}
        onSelect={onSelect}
        onRename={onRename}
        onDelete={onDelete}
        onCloseMobileSidebar={onCloseMobileSidebar}
      />
      <SidebarFooter
        onOpenSettings={onOpenSettings}
        onOpenSystemPrompt={onOpenSystemPrompt}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
    </div>
  );
}
