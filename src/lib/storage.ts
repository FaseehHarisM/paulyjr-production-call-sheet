import type { CallSheet } from '../types';
import { getTodayLocalDateString } from './formatters';
import { isValidCallSheet } from './validation';

export const STORAGE_KEY = 'paulyjr.call-sheet.v1';

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyCallSheet(): CallSheet {
  return {
    schemaVersion: 1,
    shootDate: '',
    location: '',
    generalCallTime: '',
    scenes: [],
    cast: [],
  };
}

export function createExampleCallSheet(): CallSheet {
  return {
    schemaVersion: 1,
    shootDate: getTodayLocalDateString(),
    location: 'Fort Kochi, Kerala',
    generalCallTime: '07:00',
    scenes: [
      {
        id: createId('scene'),
        sceneNumber: '01',
        description: 'Opening scene',
        time: '07:30',
      },
      {
        id: createId('scene'),
        sceneNumber: '02',
        description: 'Street conversation',
        time: '09:00',
      },
      {
        id: createId('scene'),
        sceneNumber: '03',
        description: 'Cafe sequence',
        time: '11:00',
      },
    ],
    cast: [
      {
        id: createId('cast'),
        name: 'Arjun Menon',
        character: 'Rahul',
        callTime: '07:00',
      },
      {
        id: createId('cast'),
        name: 'Meera Nair',
        character: 'Anjali',
        callTime: '08:00',
      },
      {
        id: createId('cast'),
        name: 'Rohit Kumar',
        character: 'Friend',
        callTime: '08:30',
      },
    ],
  };
}

export function isStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const probeKey = `${STORAGE_KEY}.__probe__`;
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export type LoadDraftResult = {
  callSheet: CallSheet;
  storageAvailable: boolean;
  recoveredFromError: boolean;
};

export function loadDraft(): LoadDraftResult {
  const storageAvailable = isStorageAvailable();
  if (!storageAvailable) {
    return {
      callSheet: createEmptyCallSheet(),
      storageAvailable: false,
      recoveredFromError: false,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        callSheet: createEmptyCallSheet(),
        storageAvailable: true,
        recoveredFromError: false,
      };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidCallSheet(parsed)) {
      return {
        callSheet: createEmptyCallSheet(),
        storageAvailable: true,
        recoveredFromError: true,
      };
    }

    return {
      callSheet: parsed,
      storageAvailable: true,
      recoveredFromError: false,
    };
  } catch {
    return {
      callSheet: createEmptyCallSheet(),
      storageAvailable: true,
      recoveredFromError: true,
    };
  }
}

export function saveDraft(callSheet: CallSheet): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(callSheet));
    return true;
  } catch {
    return false;
  }
}

export function clearDraftStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
