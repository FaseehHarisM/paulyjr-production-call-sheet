import { describe, expect, it } from 'vitest';
import {
  validateCastInput,
  validateSceneInput,
  validateShootDetails,
} from './validation';

describe('validation', () => {
  it('trims valid scene inputs and rejects blank or whitespace-only fields', () => {
    const invalid = validateSceneInput({
      sceneNumber: '   ',
      description: '  ',
      time: '',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.sceneNumber).toBeTruthy();
    expect(invalid.errors.description).toBeTruthy();
    expect(invalid.errors.time).toBeTruthy();

    const valid = validateSceneInput({
      sceneNumber: ' 03A ',
      description: ' Main character enters the cafe. ',
      time: '09:30',
    });
    expect(valid.valid).toBe(true);
    expect(valid.values).toEqual({
      sceneNumber: '03A',
      description: 'Main character enters the cafe.',
      time: '09:30',
    });
  });

  it('trims valid cast inputs and rejects missing fields', () => {
    const invalid = validateCastInput({
      name: '',
      character: '  ',
      callTime: '25:00',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.name).toBeTruthy();
    expect(invalid.errors.character).toBeTruthy();
    expect(invalid.errors.callTime).toBeTruthy();

    const valid = validateCastInput({
      name: ' Arjun Menon ',
      character: ' Rahul ',
      callTime: '07:00',
    });
    expect(valid.valid).toBe(true);
    expect(valid.values).toEqual({
      name: 'Arjun Menon',
      character: 'Rahul',
      callTime: '07:00',
    });
  });

  it('validates shoot details with local calendar date checks', () => {
    const invalid = validateShootDetails({
      shootDate: '2026-02-29',
      location: '   ',
      generalCallTime: '',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.shootDate).toBeTruthy();
    expect(invalid.errors.location).toBeTruthy();
    expect(invalid.errors.generalCallTime).toBeTruthy();

    const valid = validateShootDetails({
      shootDate: '2026-12-14',
      location: ' Fort Kochi, Kerala ',
      generalCallTime: '07:00',
    });
    expect(valid.valid).toBe(true);
    expect(valid.values.location).toBe('Fort Kochi, Kerala');
  });
});
