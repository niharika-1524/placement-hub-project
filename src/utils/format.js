const pad = (n) => String(n).padStart(2, '0');

// Local calendar date as YYYY-MM-DD (toISOString would use UTC).
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const today = () => toDateString(new Date());

export function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

export function formatDate(value) {
  if (!value) return '-';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(value) {
  if (!value) return '-';
  return new Date(`2000-01-01T${value}`).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const slug = (text) => text.toLowerCase().replaceAll(' ', '-');

export const percent = (done, total) => (total ? Math.round((done / total) * 100) : 0);

export const upcomingInterviews = (interviews) =>
  interviews
    .filter((i) => i.status === 'Scheduled' && i.date >= today())
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));