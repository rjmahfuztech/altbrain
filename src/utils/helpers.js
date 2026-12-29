import { isToday, isYesterday, subDays, isAfter, format } from 'date-fns';

/**
 * Group conversations by chronological periods:
 * Today, Yesterday, Previous 7 Days, Older
 * @param {Array} conversations 
 * @returns {Object} Grouped conversations
 */
export function groupConversations(conversations) {
  const groups = {
    today: [],
    yesterday: [],
    lastSevenDays: [],
    older: []
  };

  const now = new Date();
  const sevenDaysAgo = subDays(now, 7);

  // Sort conversations by updatedAt descending
  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);

  sorted.forEach(chat => {
    const date = new Date(chat.updatedAt);
    if (isToday(date)) {
      groups.today.push(chat);
    } else if (isYesterday(date)) {
      groups.yesterday.push(chat);
    } else if (isAfter(date, sevenDaysAgo)) {
      groups.lastSevenDays.push(chat);
    } else {
      groups.older.push(chat);
    }
  });

  return groups;
}

/**
 * Capitalizes a string
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Formats timestamps
 */
export function formatTime(timestamp) {
  return format(new Date(timestamp), 'h:mm a');
}
