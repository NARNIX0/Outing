import { User, Event } from '../types';

// Date formatting
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(timeString: string): string {
  // "14:30" → "2:30 PM"
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

// Validation
export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 6) errors.push('Password must be at least 6 characters');
  if (!password.trim()) errors.push('Password cannot be empty');
  return { valid: errors.length === 0, errors };
}

export function validateAge(age: number): boolean {
  return age >= 18 && age <= 120;
}

// ID generation
export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Event helpers
export function isEventInPast(event: Event): boolean {
  return new Date(event.date).getTime() < Date.now();
}

export function isEventSoon(event: Event, hoursAhead: number = 24): boolean {
  const eventTime = new Date(event.date).getTime();
  const now = Date.now();
  const timeLimit = now + hoursAhead * 60 * 60 * 1000;
  return eventTime > now && eventTime <= timeLimit;
}

// User helpers
export function getUserInitial(user: User): string {
  return (user.name?.charAt(0) || 'U').toUpperCase();
}

export function getAvatarColor(userId: string): string {
  const colors = ['#e3b430', '#b493cc', '#4caf50', '#ff6b6b', '#ffa500'];
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

