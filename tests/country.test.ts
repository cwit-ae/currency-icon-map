import { getCurrencyIcon, getCurrency } from '../src/index';
import { COUNTRY_TO_CURRENCY } from '../src/data/index';

describe('country resolution', () => {
  it('resolves an ISO 3166-1 alpha-2 country code', () => {
    expect(getCurrencyIcon('JP').currency?.code).toBe('JPY');
    expect(getCurrencyIcon('jp').matchType).toBe('country');
    expect(getCurrencyIcon('GB').currency?.code).toBe('GBP');
    expect(getCurrencyIcon('IN').currency?.code).toBe('INR');
  });

  it('resolves a country name', () => {
    expect(getCurrency('Japan')?.code).toBe('JPY');
    expect(getCurrencyIcon('Japan').matchType).toBe('country');
    expect(getCurrency('united states of america')?.code).toBe('USD');
  });

  it('maps multi-country currencies from any member', () => {
    // Both Germany and France use the euro.
    expect(getCurrency('DE')?.code).toBe('EUR');
    expect(getCurrency('FR')?.code).toBe('EUR');
  });

  it('does not treat a currency code as a country', () => {
    // "US" is a country (→ USD); "USD" is a code (→ USD). Both land on USD but
    // via different paths.
    expect(getCurrencyIcon('US').matchType).toBe('country');
    expect(getCurrencyIcon('USD').matchType).toBe('code');
  });
});

describe('country primary currency', () => {
  // Countries listed under several ISO 4217 codes (fund codes, withdrawn or
  // superseded currencies) must resolve to the one in everyday use.
  it.each([
    ['CH', 'Switzerland', 'CHF'],
    ['CL', 'Chile', 'CLP'],
    ['UY', 'Uruguay', 'UYU'],
    ['CU', 'Cuba', 'CUP'],
    ['SV', 'El Salvador', 'USD'],
    ['BG', 'Bulgaria', 'EUR'],
    ['US', 'United States of America', 'USD'],
    ['MX', 'Mexico', 'MXN'],
    ['CO', 'Colombia', 'COP'],
    ['BO', 'Bolivia', 'BOB'],
  ])('%s / %s resolves to %s', (alpha2, name, code) => {
    expect(getCurrency(alpha2)?.code).toBe(code);
    expect(getCurrency(name)?.code).toBe(code);
  });

  it('VE resolves to VES', () => {
    expect(getCurrency('VE')?.code).toBe('VES');
  });

  it('every primary currency lists its country', () => {
    for (const [alpha2, code] of Object.entries(COUNTRY_TO_CURRENCY)) {
      expect(getCurrency(code)?.countries).toContain(alpha2);
    }
  });
});
