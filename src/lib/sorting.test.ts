import { describe, expect, it } from 'vitest';
import { sortCast, sortScenes } from './sorting';
import type { CastMember, Scene } from '../types';

describe('sortScenes', () => {
  it('sorts scenes in ascending chronological order without mutating input', () => {
    const input: Scene[] = [
      { id: 's3', sceneNumber: '03', description: 'Cafe conversation', time: '11:00' },
      { id: 's1', sceneNumber: '01', description: 'Opening scene', time: '07:30' },
      { id: 's2', sceneNumber: '02', description: 'Street scene', time: '09:00' },
    ];
    const snapshot = [...input];

    const sorted = sortScenes(input);

    expect(sorted.map((scene) => scene.sceneNumber)).toEqual(['01', '02', '03']);
    expect(input).toEqual(snapshot);
  });

  it('preserves relative order when scheduled times are identical', () => {
    const input: Scene[] = [
      { id: 'a', sceneNumber: '04A', description: 'First beat', time: '09:30' },
      { id: 'b', sceneNumber: '02', description: 'Earlier scene', time: '08:00' },
      { id: 'c', sceneNumber: '04B', description: 'Second beat', time: '09:30' },
      { id: 'd', sceneNumber: '04C', description: 'Third beat', time: '09:30' },
    ];

    const sorted = sortScenes(input);

    expect(sorted.map((scene) => scene.id)).toEqual(['b', 'a', 'c', 'd']);
  });
});

describe('sortCast', () => {
  it('sorts cast members in ascending order by call time', () => {
    const input: CastMember[] = [
      { id: 'c3', name: 'Rohit Kumar', character: 'Friend', callTime: '08:30' },
      { id: 'c1', name: 'Arjun Menon', character: 'Rahul', callTime: '07:00' },
      { id: 'c2', name: 'Meera Nair', character: 'Doctor', callTime: '08:00' },
    ];

    const sorted = sortCast(input);

    expect(sorted.map((member) => member.name)).toEqual([
      'Arjun Menon',
      'Meera Nair',
      'Rohit Kumar',
    ]);
  });

  it('preserves relative order when cast call times are identical', () => {
    const input: CastMember[] = [
      { id: '1', name: 'Arjun Menon', character: 'Rahul', callTime: '07:00' },
      { id: '2', name: 'Meera Nair', character: 'Anjali', callTime: '07:00' },
      { id: '3', name: 'Rohit Kumar', character: 'Friend', callTime: '06:30' },
    ];

    const sorted = sortCast(input);

    expect(sorted.map((member) => member.id)).toEqual(['3', '1', '2']);
  });
});
