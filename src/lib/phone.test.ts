import { describe, expect, it } from 'vitest';
import { isValidBangladeshPhone, normalizeBangladeshPhone } from './phone';

describe('normalizeBangladeshPhone', () => {
  it('normalizes 01XXXXXXXXX to +8801XXXXXXXXX', () => {
    expect(normalizeBangladeshPhone('01712345678')).toBe('+8801712345678');
  });

  it('normalizes 8801XXXXXXXXX to +8801XXXXXXXXX', () => {
    expect(normalizeBangladeshPhone('8801712345678')).toBe('+8801712345678');
  });

  it('keeps +8801XXXXXXXXX unchanged', () => {
    expect(normalizeBangladeshPhone('+8801712345678')).toBe('+8801712345678');
  });

  it('strips spaces and hyphens before validating', () => {
    expect(normalizeBangladeshPhone('01712-345 678')).toBe('+8801712345678');
    expect(normalizeBangladeshPhone('+880 1712 345678')).toBe('+8801712345678');
  });

  it('returns null for too-short numbers', () => {
    expect(normalizeBangladeshPhone('0171234567')).toBeNull();
    expect(normalizeBangladeshPhone('01712')).toBeNull();
  });

  it('returns null for too-long numbers', () => {
    expect(normalizeBangladeshPhone('017123456789')).toBeNull();
  });

  it('returns null for numbers not starting with 01', () => {
    expect(normalizeBangladeshPhone('02712345678')).toBeNull();
    expect(normalizeBangladeshPhone('11712345678')).toBeNull();
  });

  it('returns null for foreign country codes', () => {
    expect(normalizeBangladeshPhone('+919876543210')).toBeNull();
    expect(normalizeBangladeshPhone('+12125551234')).toBeNull();
  });

  it('returns null for empty and non-numeric input', () => {
    expect(normalizeBangladeshPhone('')).toBeNull();
    expect(normalizeBangladeshPhone('abcdefghijk')).toBeNull();
  });
});

describe('isValidBangladeshPhone', () => {
  it('accepts the documented formats', () => {
    expect(isValidBangladeshPhone('01712345678')).toBe(true);
    expect(isValidBangladeshPhone('8801712345678')).toBe(true);
    expect(isValidBangladeshPhone('+8801712345678')).toBe(true);
  });

  it('rejects invalid numbers', () => {
    expect(isValidBangladeshPhone('017123')).toBe(false);
    expect(isValidBangladeshPhone('')).toBe(false);
  });
});
