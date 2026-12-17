import { CODE_LENGTH, CODE_PATTERN, generateCode } from './generate-code.js';

describe('generateCode', () => {
  it('returns a base62 code of the default length', () => {
    const code = generateCode();
    expect(code).toHaveLength(CODE_LENGTH);
    expect(code).toMatch(CODE_PATTERN);
  });

  it('respects a custom length', () => {
    expect(generateCode(12)).toHaveLength(12);
  });

  it('does not repeat across many calls', () => {
    const codes = new Set(Array.from({ length: 10_000 }, () => generateCode()));
    expect(codes.size).toBe(10_000);
  });
});
