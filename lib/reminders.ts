import { getMeta, setMeta } from './db';

type Reminder = {
  id: string;
  date: number;
  title: string;
  body: string;
  repeats?: boolean;
};

const META_KEY = 'reminders';

async function loadAll(): Promise<Reminder[]> {
  try {
    const raw = await getMeta(META_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(Boolean);
  } catch {
    return [];
  }
}

async function saveAll(list: Reminder[]): Promise<void> {
  try {
    await setMeta(META_KEY, JSON.stringify(list));
  } catch {}
}

export async function listReminders(): Promise<Reminder[]> {
  const list = await loadAll();
  return list.sort((a, b) => a.date - b.date);
}

export async function scheduleReminder(
  date: Date,
  title: string,
  body: string,
  repeats: boolean = false
): Promise<string | undefined> {
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const next: Reminder = { id, date: date.getTime(), title, body, repeats };
  const list = await loadAll();
  list.push(next);
  await saveAll(list);
  return id;
}

export async function cancelReminder(id: string): Promise<void> {
  const list = await loadAll();
  const next = list.filter((r) => r.id !== id);
  await saveAll(next);
}
