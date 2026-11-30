/**
 * Dataset coverage: currencies, everyday country names and names/aliases that
 * the upstream data sources miss or that other entries could shadow.
 */
import { getCurrency, getCurrencyIcon, listCurrencies } from '../src/index';
import { COUNTRY_ALIASES, COUNTRY_TO_CURRENCY } from '../src/data/index';

describe('ISO 4217 additions', () => {
  it.each([
    ['XCG', '532', 'Caribbean Guilder'],
    ['XAD', '396', 'Arab Accounting Dinar'],
  ])('%s is available by code, numeric code and name', (code, numeric, name) => {
    expect(getCurrency(code)).toMatchObject({ code, numeric, name, minorUnits: 2 });
    expect(getCurrency(numeric)?.code).toBe(code);
    expect(getCurrency(name)?.code).toBe(code);
  });

  it.each(['CW', 'SX', 'Curaçao', 'Curacao', 'Sint Maarten'])('%s uses XCG', (query) => {
    expect(getCurrency(query)?.code).toBe('XCG');
  });

  it.each(['ANG', 'BGN', 'CUC'])('withdrawn currency %s still resolves by code', (code) => {
    expect(getCurrencyIcon(code)).toMatchObject({ matched: true, matchType: 'code' });
  });
});

describe('everyday country names', () => {
  it.each([
    ['UK', 'GBP'],
    ['Great Britain', 'GBP'],
    ['USA', 'USD'],
    ['United States', 'USD'],
    ['UAE', 'AED'],
    ['Russia', 'RUB'],
    ['Turkey', 'TRY'],
    ['Türkiye', 'TRY'],
    ['South Korea', 'KRW'],
    ['North Korea', 'KPW'],
    ['Iran', 'IRR'],
    ['Taiwan', 'TWD'],
    ['Tanzania', 'TZS'],
    ['Czechia', 'CZK'],
    ['Ivory Coast', 'XOF'],
    ['Laos', 'LAK'],
    ['Syria', 'SYP'],
    ['Moldova', 'MDL'],
    ['Brunei', 'BND'],
    ['Vatican City', 'EUR'],
    ['Cape Verde', 'CVE'],
    ['Macau', 'MOP'],
    ['Burma', 'MMK'],
    ['East Timor', 'USD'],
    ['Swaziland', 'SZL'],
    ['Saint Martin', 'EUR'],
  ])('%s resolves to %s', (name, code) => {
    expect(getCurrencyIcon(name)).toMatchObject({
      matchType: 'country',
      currency: { code },
    });
  });

  it('every country alias resolves to that country’s currency', () => {
    for (const [alpha2, aliases] of Object.entries(COUNTRY_ALIASES)) {
      for (const alias of aliases) {
        expect([alias, getCurrency(alias)?.code]).toEqual([alias, COUNTRY_TO_CURRENCY[alpha2]]);
      }
    }
  });
});

describe('names and aliases are reachable', () => {
  it('every currency alias resolves to its own currency', () => {
    for (const c of listCurrencies()) {
      for (const alias of c.aliases) {
        expect([alias, getCurrency(alias)?.code]).toEqual([alias, c.code]);
      }
    }
  });

  it('prefers VES for the name it shares with VED', () => {
    expect(getCurrency('Bolívar Soberano')?.code).toBe('VES');
    expect(getCurrency('VED')?.code).toBe('VED');
  });
});
