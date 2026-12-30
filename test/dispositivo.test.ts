import { describe, expect, it } from 'vitest';
import { sistema } from '../src/dispositivo';

describe('riconoscimento del dispositivo', () => {
  it('sceglie le istruzioni giuste', () => {
    expect(sistema('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)', 5)).toBe('iphone');
    expect(sistema('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('iphone');
    expect(sistema('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('mac');
    expect(sistema('Mozilla/5.0 (Linux; Android 16)', 5)).toBe('android');
    expect(sistema('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('pc');
  });
});
