import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function AppShell({ children, sidebar, isSidebarOpen, setIsSidebarOpen, hideSidebar = false }) {
  return (
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-white dark:bg-[#0d0d0f] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      
      {/* Desktop Sidebar */}
      {!hideSidebar && (
        <aside className="hidden md:flex flex-col w-[280px] h-full bg-slate-50 dark:bg-[#161618] border-r border-slate-200 dark:border-[#2a2a2e] flex-shrink-0 z-20">
          {sidebar}
        </aside>
      )}

      {/* Mobile Sidebar drawer */}
      {!hideSidebar && (
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-black/60 z-30 md:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="fixed top-0 bottom-0 left-0 w-[280px] bg-slate-50 dark:bg-[#161618] border-r border-slate-200 dark:border-[#2a2a2e] z-40 md:hidden flex flex-col h-full"
              >
                {sidebar}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}

      {/* Main chat window container */}
      <main className="flex flex-col flex-grow h-full min-w-0 relative z-10 bg-white dark:bg-[#0d0d0f]">
        {children}
      </main>

    </div>
  );
}
