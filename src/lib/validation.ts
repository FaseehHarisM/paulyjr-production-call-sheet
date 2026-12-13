import type { CallSheet, CastMember, Scene, ValidationErrors } from '../types';
import { isValidDateString, isValidTimeString } from './formatters';

export type ShootDetailsField = 'shootDate' | 'location' | 'generalCallTime';
export type SceneField = 'sceneNumber' | 'description' | 'time';
export type CastField = 'name' | 'character' | 'callTime';

export type ValidationResult<T extends string, V> = {
  valid: boolean;
  errors: ValidationErrors<T>;
  values: V;
};

export function validateShootDetails(input: {
  shootDate: string;
  location: string;
  generalCallTime: string;
}): ValidationResult<
  ShootDetailsField,
  { shootDate: string; location: string; generalCallTime: string }
> {
  const errors: ValidationErrors<ShootDetailsField> = {};
  const shootDate = input.shootDate.trim();
  const location = input.location.trim();
  const generalCallTime = input.generalCallTime.trim();

  if (!isValidDateString(shootDate)) {
    errors.shootDate = 'Select a valid shoot date.';
  }

  if (location.length === 0) {
    errors.location = 'Enter a shoot location.';
  }

  if (!isValidTimeString(generalCallTime)) {
    errors.generalCallTime = 'Select a general call time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { shootDate, location, generalCallTime },
  };
}

export function validateSceneInput(input: {
  sceneNumber: string;
  description: string;
  time: string;
}): ValidationResult<
  SceneField,
  { sceneNumber: string; description: string; time: string }
> {
  const errors: ValidationErrors<SceneField> = {};
  const sceneNumber = input.sceneNumber.trim();
  const description = input.description.trim();
  const time = input.time.trim();

  if (sceneNumber.length === 0) {
    errors.sceneNumber = 'Enter a scene number.';
  }

  if (description.length === 0) {
    errors.description = 'Enter a scene description.';
  }

  if (!isValidTimeString(time)) {
    errors.time = 'Select a scheduled time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { sceneNumber, description, time },
  };
}

export function validateCastInput(input: {
  name: string;
  character: string;
  callTime: string;
}): ValidationResult<
  CastField,
  { name: string; character: string; callTime: string }
> {
  const errors: ValidationErrors<CastField> = {};
  const name = input.name.trim();
  const character = input.character.trim();
  const callTime = input.callTime.trim();

  if (name.length === 0) {
    errors.name = 'Enter the cast member name.';
  }

  if (character.length === 0) {
    errors.character = 'Enter the character name.';
  }

  if (!isValidTimeString(callTime)) {
    errors.callTime = 'Select an individual call time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { name, character, callTime },
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidSceneRecord(value: unknown): value is Scene {
  if (!isPlainRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.sceneNumber === 'string' &&
    value.sceneNumber.trim().length > 0 &&
    typeof value.description === 'string' &&
    value.description.trim().length > 0 &&
    typeof value.time === 'string' &&
    isValidTimeString(value.time)
  );
}

function isValidCastRecord(value: unknown): value is CastMember {
  if (!isPlainRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.character === 'string' &&
    value.character.trim().length > 0 &&
    typeof value.callTime === 'string' &&
    isValidTimeString(value.callTime)
  );
}

/**
 * Runtime type guard for CallSheet objects loaded from localStorage or shared URLs.
 */
export function isValidCallSheet(value: unknown): value is CallSheet {
  if (!isPlainRecord(value)) {
    return false;
  }

  if (value.schemaVersion !== 1) {
    return false;
  }

  if (typeof value.shootDate !== 'string') {
    return false;
  }
  if (value.shootDate !== '' && !isValidDateString(value.shootDate)) {
    return false;
  }

  if (typeof value.location !== 'string') {
    return false;
  }

  if (typeof value.generalCallTime !== 'string') {
    return false;
  }
  if (
    value.generalCallTime !== '' &&
    !isValidTimeString(value.generalCallTime)
  ) {
    return false;
  }

  if (!Array.isArray(value.scenes) || !value.scenes.every(isValidSceneRecord)) {
    return false;
  }

  if (!Array.isArray(value.cast) || !value.cast.every(isValidCastRecord)) {
    return false;
  }

  return true;
}
