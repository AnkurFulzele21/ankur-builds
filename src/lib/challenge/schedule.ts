import { PROJECT_31_CONFIG } from "@/lib/challenge/config";

/**
 * Local-Timezone Checkpoint Schedule Engine
 * -----------------------------------------
 * Every day unlocks at the specified wall-clock time in the user's OWN local timezone:
 *  - Day 1:  01 Jan 2027, 12:00 PM local time
 *  - Days 2-31: 02..31 Jan 2027, 06:30 PM local time
 */

export function getCheckpointUnlockDate(day: number): Date {
  const clamped = Math.min(Math.max(Math.floor(day), 1), PROJECT_31_CONFIG.totalDays);
  const hour = clamped === 1 ? 12 : 18;
  const minute = clamped === 1 ? 0 : 30;
  // Using numeric Date(year, monthIndex, day, hour, minute) uses user's local wall-clock timezone!
  return new Date(2027, 0, clamped, hour, minute, 0, 0);
}

export function isCheckpointUnlocked(
  day: number,
  now: Date = new Date(),
  organizerOverride = false
): boolean {
  if (organizerOverride) return true;
  return now.getTime() >= getCheckpointUnlockDate(day).getTime();
}

export function getCheckpointDeadlineDate(day: number): Date {
  const clamped = Math.min(Math.max(Math.floor(day), 1), PROJECT_31_CONFIG.totalDays);
  if (clamped < PROJECT_31_CONFIG.totalDays) {
    return getCheckpointUnlockDate(clamped + 1);
  }
  return new Date(getCheckpointUnlockDate(clamped).getTime() + 24 * 60 * 60 * 1000);
}

export function isCheckpointLate(day: number, now: Date = new Date()): boolean {
  return now.getTime() >= getCheckpointDeadlineDate(day).getTime();
}

export function getFirstMissingPreviousDay(
  day: number,
  submissionsByDay: Record<number, unknown>
): number | null {
  const target = Math.min(Math.max(Math.floor(day), 1), PROJECT_31_CONFIG.totalDays);
  for (let d = 1; d < target; d++) {
    if (!submissionsByDay[d]) return d;
  }
  return null;
}

export function getUnlockedCount(
  now: Date = new Date(),
  organizerOverride = false
): number {
  if (organizerOverride) return PROJECT_31_CONFIG.totalDays;
  let count = 0;
  for (let d = 1; d <= PROJECT_31_CONFIG.totalDays; d++) {
    if (isCheckpointUnlocked(d, now, false)) {
      count += 1;
    }
  }
  return count;
}

export function getNextLockedCheckpoint(now: Date = new Date()): {
  day: number;
  unlockDate: Date;
  msLeft: number;
} | null {
  const nowMs = now.getTime();
  for (let d = 1; d <= PROJECT_31_CONFIG.totalDays; d++) {
    const unlockDate = getCheckpointUnlockDate(d);
    const msLeft = unlockDate.getTime() - nowMs;
    if (msLeft > 0) {
      return { day: d, unlockDate, msLeft };
    }
  }
  return null;
}

export function formatUnlockCountdown(msLeft: number): {
  days: number;
  hours: number;
  mins: number;
  secs: number;
  compact: string;
} {
  const safe = Math.max(0, msLeft);
  const days = Math.floor(safe / (1000 * 60 * 60 * 24));
  const hours = Math.floor((safe / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((safe / (1000 * 60)) % 60);
  const secs = Math.floor((safe / 1000) % 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  parts.push(`${String(hours).padStart(2, "0")}h`);
  parts.push(`${String(mins).padStart(2, "0")}m`);
  parts.push(`${String(secs).padStart(2, "0")}s`);

  return { days, hours, mins, secs, compact: parts.join(" ") };
}

export function getUserTimeZoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Local Time";
  } catch {
    return "Local Time";
  }
}

export function formatLocalUnlockTime(day: number): string {
  const dt = getCheckpointUnlockDate(day);
  const dayStr = String(dt.getDate()).padStart(2, "0");
  const timeStr = dt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${dayStr} Jan 2027, ${timeStr}`;
}

export function getCheckpointUnlockUtcMsForOffset(
  day: number,
  tzOffsetMinutes: number
): number {
  const clampedDay = Math.min(Math.max(Math.floor(day), 1), PROJECT_31_CONFIG.totalDays);
  const clampedOffset = Math.min(Math.max(Math.round(tzOffsetMinutes), -840), 720);
  const hour = clampedDay === 1 ? 12 : 18;
  const minute = clampedDay === 1 ? 0 : 30;
  return Date.UTC(2027, 0, clampedDay, hour, minute, 0, 0) + clampedOffset * 60 * 1000;
}

export function isCheckpointUnlockedForOffset(
  day: number,
  tzOffsetMinutes: number,
  nowMs: number = Date.now(),
  organizerOverride = false
): boolean {
  if (organizerOverride) return true;
  return nowMs >= getCheckpointUnlockUtcMsForOffset(day, tzOffsetMinutes);
}

export function getCheckpointDeadlineUtcMsForOffset(
  day: number,
  tzOffsetMinutes: number
): number {
  const clampedDay = Math.min(Math.max(Math.floor(day), 1), PROJECT_31_CONFIG.totalDays);
  if (clampedDay < PROJECT_31_CONFIG.totalDays) {
    return getCheckpointUnlockUtcMsForOffset(clampedDay + 1, tzOffsetMinutes);
  }
  return (
    getCheckpointUnlockUtcMsForOffset(clampedDay, tzOffsetMinutes) +
    24 * 60 * 60 * 1000
  );
}

export function isCheckpointLateForOffset(
  day: number,
  tzOffsetMinutes: number,
  nowMs: number = Date.now()
): boolean {
  return nowMs >= getCheckpointDeadlineUtcMsForOffset(day, tzOffsetMinutes);
}
