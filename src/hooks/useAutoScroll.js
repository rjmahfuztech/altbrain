import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook to manage chat message auto-scrolling
 * Automatically scrolls down if the user is already near the bottom,
 * but allows them to scroll up and read history without snapping back down.
 */
export function useAutoScroll(dependencies = []) {
  const scrollRef = useRef(null);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    
    // Check if user is within 150px of the bottom
    const threshold = 150;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
    setIsNearBottom(isAtBottom);
  };

  const scrollToBottom = (force = false) => {
    const el = scrollRef.current;
    if (!el) return;
    
    if (force || isNearBottom) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: force ? 'auto' : 'smooth',
      });
    }
  };

  // Watch dependencies (e.g. messages list size, streaming text chunks)
  useEffect(() => {
    scrollToBottom();
  }, dependencies);

  return {
    scrollRef,
    scrollToBottom: () => scrollToBottom(true),
    handleScroll: checkScroll,
  };
}
