import { CATEGORIES } from './mock-data';

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getCategoryColor(category: string): string {
  return (CATEGORIES as Record<string, { color: string }>)[category]?.color || '#8b5cf6';
}

export function getCategoryLabel(category: string): string {
  return (CATEGORIES as Record<string, { label: string }>)[category]?.label || category;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getMasteryLevel(mastery: number): { label: string; color: string } {
  if (mastery >= 90) return { label: 'Expert', color: '#10b981' };
  if (mastery >= 75) return { label: 'Proficient', color: '#06b6d4' };
  if (mastery >= 60) return { label: 'Intermediate', color: '#f59e0b' };
  if (mastery >= 40) return { label: 'Beginner', color: '#f97316' };
  return { label: 'Novice', color: '#ef4444' };
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}
