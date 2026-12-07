const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const daysBefore = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
};

const startOfWeek = (date: Date) => {
  const day = startOfDay(date);
  const daysSinceMonday = (day.getDay() + 6) % 7;
  return daysBefore(day, daysSinceMonday);
};

const monthDay = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;

export type PostGroup<T> = { key: string; label: string; posts: T[] };

export function groupPostsByDate<T extends { createdAt: string }>(
  posts: T[],
  now = new Date(),
): PostGroup<T>[] {
  const today = startOfDay(now);
  const yesterday = daysBefore(today, 1);
  const weekAgo = daysBefore(today, 7);

  const groups: PostGroup<T>[] = [];
  const byKey = new Map<string, PostGroup<T>>();
  for (const post of posts) {
    const created = new Date(post.createdAt);
    let key: string;
    let label: string;
    if (created >= today) {
      key = "today";
      label = "Today";
    } else if (created >= yesterday) {
      key = "yesterday";
      label = "Yesterday";
    } else if (created >= weekAgo) {
      key = "last-week";
      label = "Last Week";
    } else {
      const monday = startOfWeek(created);
      const sunday = daysBefore(monday, -6);
      key = `week-${monday.getFullYear()}-${monthDay(monday)}`;
      label = `Week ${monthDay(monday)} - ${monthDay(sunday)}`;
    }
    let group = byKey.get(key);
    if (!group) {
      group = { key, label, posts: [] };
      byKey.set(key, group);
      groups.push(group);
    }
    group.posts.push(post);
  }
  return groups;
}

export function formatListTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const today = startOfDay(now);
  if (date >= today) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (date >= daysBefore(today, 7)) {
    return date.toLocaleDateString([], { weekday: "long" });
  }
  return date.toLocaleDateString([], { month: "numeric", day: "numeric", year: "2-digit" });
}

export const formatTimestamp = (iso: string) =>
  new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
