import type { CastMember, Scene } from '../types';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Converts a 24-hour HH:MM string into minutes since midnight.
 * Invalid values sort to the end.
 */
export function parseTimeToMinutes(timeStr: string): number {
  const match = TIME_PATTERN.exec(timeStr.trim());
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

function sortByTimeStable<T>(
  items: readonly T[],
  getTime: (item: T) => string,
): T[] {
  return items
    .map((item, index) => ({
      item,
      index,
      minutes: parseTimeToMinutes(getTime(item)),
    }))
    .sort((a, b) => {
      if (a.minutes !== b.minutes) {
        return a.minutes - b.minutes;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}

/**
 * Returns a new array of scenes sorted chronologically by scheduled time,
 * preserving original relative order when times match.
 */
export function sortScenes(scenes: readonly Scene[]): Scene[] {
  return sortByTimeStable(scenes, (scene) => scene.time);
}

/**
 * Returns a new array of cast members sorted chronologically by call time,
 * preserving original relative order when call times match.
 */
export function sortCast(cast: readonly CastMember[]): CastMember[] {
  return sortByTimeStable(cast, (member) => member.callTime);
}
