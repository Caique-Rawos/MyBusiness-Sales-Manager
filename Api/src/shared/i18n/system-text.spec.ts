import { SYSTEM_TEXT_PREFIX, systemText } from './system-text';

describe('systemText', () => {
  it('should build a tag the frontend translates', () => {
    expect(systemText('SALE_ENTRY')).toBe(`${SYSTEM_TEXT_PREFIX}SALE_ENTRY`);
    expect(systemText('SALE_ENTRY')).toBe('i18n:SALE_ENTRY');
  });
});
