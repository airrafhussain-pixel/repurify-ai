/**
 * formatDate — human-readable date string
 * @param {string|Date} date
 * @param {'short'|'long'} style
 */
export function formatDate(date, style = 'short') {
  const d = new Date(date);
  if (style === 'long') {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * timeAgo — relative time string ("2 hours ago")
 */
export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year',   seconds: 31536000 },
    { label: 'month',  seconds: 2592000  },
    { label: 'week',   seconds: 604800   },
    { label: 'day',    seconds: 86400    },
    { label: 'hour',   seconds: 3600     },
    { label: 'minute', seconds: 60       },
  ];
  for (const { label, seconds: s } of intervals) {
    const count = Math.floor(seconds / s);
    if (count >= 1) return `${count} ${label}${count !== 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/**
 * wordCount — quick word counter for UI display
 */
export function wordCount(text) {
  if (!text?.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

/**
 * truncate — clip text to n chars with ellipsis
 */
export function truncate(text, maxLength = 120) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * copyToClipboard — returns a promise resolving to true/false
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * getPlatformColor — accent color per platform for UI badges
 */
export function getPlatformColor(platform) {
  const map = {
    linkedin:       '#0077b5',
    twitter_thread: '#1da1f2',
    newsletter:     '#f59e0b',
    blog_summary:   '#22c55e',
    hook:           '#a855f7',
  };
  return map[platform] || 'var(--color-accent)';
}
