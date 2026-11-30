# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] — 2026-11-30

### Added

- **Two ISO 4217 currencies:** `XCG` (Caribbean guilder) and `XAD` (Arab
  accounting dinar). All 178 currencies on the ISO list published on 2026-09-17
  are now included.
- **Everyday country names**, such as "UK", "USA", "UAE", "China", "Russia",
  "Turkey", "Iran", "Taiwan", "Laos", and "Sint Maarten". Names shared by several
  countries, such as "Congo", are left out. The list is exported as
  `COUNTRY_ALIASES` from `currency-icon-map/data`.

### Fixed

- Curaçao, Sint Maarten, and the numeric code `532` now resolve to XCG, which
  replaced ANG in 2025. `ANG` still resolves by code.
- "Bolívar Soberano", a name VES and VED share, now resolves to VES.
- Removed the INR alias `rs`. It never worked, because `RS` is Serbia's country
  code, which is checked first.
- The README listed `ANG`, `BGN`, and `CUC` as active. They have been withdrawn
  and are kept only for older data.

- **The React adapters are now tree-shakeable.** They looked icons up by name in
  the library's full namespace, so bundlers included every icon. They now use
  generated registries holding only the icons a currency can resolve to. With
  esbuild (minified, React excluded, same library versions): Tabler
  3,001 → 66 kB, Font Awesome 1,030 → 137 kB, Heroicons 800 → 64 kB, Lucide
  752 → 51 kB. The adapter API is unchanged, and so are the icons for existing
  currency codes. Heroicons needs 2.0.18 or later for the smaller bundle.
- **Wrong currency for some countries.** When several ISO 4217 codes list a
  country, the alphabetically first one was used. Now corrected: Switzerland
  (CHE → CHF), Chile (CLF → CLP), Uruguay (UYI → UYU), Cuba (CUC → CUP),
  Venezuela (VED → VES), and El Salvador (SVC → USD).
- Bulgaria now resolves to EUR, which it adopted on 2026-01-01. `BGN` still
  resolves by code.
- **TypeScript types for ES module imports.** Types are now emitted separately
  for ESM and CommonJS and listed first in `exports`. With `nodenext`, ES module
  imports used to get CommonJS types, so valid code such as
  `currencyIconMap.configure()` on the default export failed to compile.
- `sideEffects: false` now takes effect. The `package.json` files added to
  `dist/esm` and `dist/cjs` in 1.0.2 hid it from bundlers, so an unused import
  still added about 46 kB.

### Changed

- Raised two optional peer dependency minimums to the first versions that work
  with the adapters in esbuild, Rollup, and webpack: `@fortawesome/free-solid-svg-icons`
  `>=6.2.1` (was `>=6.0.0`) and `@heroicons/react` `>=2.0.14` (was `>=2.0.0`).
  Older versions lack the Bangladeshi taka icon, which webpack would now report
  as a build error. Heroicons before 2.0.14 also can't be imported as ES modules
  by webpack or Node.
- Validated the icon maps against `lucide-react@1.54.0`,
  `@tabler/icons-react@3.49.0`, and `@fortawesome/free-solid-svg-icons@7.3.1`.
- `npm run build` now clears `dist/` first, so old files can't be published.
- Fixed every `npm audit` advisory in the development dependencies, which
  included moving Jest from 30 to 29.7. The published package has no runtime
  dependencies and was not affected.
- Moved TypeScript from 6.0 back to 5.9. With 6.0, type checking, tests, and the
  build all failed.
- Added a demo GIF to the README.

## [1.0.2] — 2026-06-17

### Fixed

- **Dual-package (ESM/CJS) resolution.** The build now emits
  `dist/esm/package.json` (`type: module`) and `dist/cjs/package.json`
  (`type: commonjs`) so native `import "currency-icon-map"` works on Node 18/20,
  not only `require()`. Added a packed-tarball smoke test (`npm run smoke`, in
  CI) that installs the real tarball into ESM and CommonJS consumers.
- Added `@fortawesome/fontawesome-svg-core` as an optional peer dependency (the
  Font Awesome adapter and README require it).
- `configure()` now deep-merges `extraIcons` per currency code, so adding a
  later override for one library no longer wipes an earlier override for another.
- `extraIcons` keys are normalized (case-insensitive), so `doge` and `DOGE`
  address the same currency.
- Fuller validation of `extraCurrencies` (numeric, symbol, minorUnits, crypto,
  and array element types).

### Changed

- Documented that the React adapters are not tree-shakeable; the headless
  `resolveIconName` API is the recommended path for size-sensitive bundles.

## [1.0.1] — 2026-06-17

### Changed

- Upgraded validated icon libraries to `lucide-react@1.20.0`,
  `@tabler/icons-react@3.44.0`, and `@fortawesome/free-solid-svg-icons@7.2.0`
  (with `react@19` / FA v7 adapter stack) and regenerated the icon maps.

## [1.0.0] — 2026-06-17

Initial release.

### Added

- **Currency resolution** from four input forms — ISO 4217 alpha-3 code, ISO
  4217 numeric code, currency symbol, ISO 3166-1 country (alpha-2 or name),
  currency name, and curated colloquial aliases — with a deterministic
  resolution order and a guaranteed default fallback.
- **184 currencies**: all 179 active ISO 4217 entries plus a curated set of
  digital currencies (BTC, ETH, LTC, XRP, XMR).
- **Icon-name maps for four libraries** — Lucide, Tabler, Font Awesome (free
  solid), and Heroicons — generated and validated against the pinned versions
  `lucide-react@1.20.0`, `@tabler/icons-react@3.44.0`,
  `@fortawesome/free-solid-svg-icons@7.2.0`, and `@heroicons/react@2.2.0`.
- **Public API**: `getCurrencyIcon`, `getCurrency`, `resolveIconName`,
  `listCurrencies`, and `createCurrencyIconMap` for custom instances (custom
  default icons, extra currencies, and per-library icon overrides).
- **Optional React adapters** at `currency-icon-map/lucide`,
  `/tabler`, `/fontawesome`, and `/heroicons`, each exposing a `<CurrencyIcon>`
  component and `get*Icon` helpers. Icon libraries are optional peer
  dependencies and are never bundled.
- **Raw data subpath** `currency-icon-map/data` exposing the embedded datasets
  and `VALIDATED_VERSIONS`.
- **Zero runtime dependencies.** Dual ESM/CJS builds with first-class
  TypeScript types.
- Input validation (`TypeError` for non-strings, `RangeError` for over-length
  queries) and an icon-name-validity test suite that fails CI if any mapped name
  does not exist in its target library.

[1.1.0]: https://github.com/cwit-ae/currency-icon-map/releases/tag/v1.1.0
[1.0.2]: https://github.com/cwit-ae/currency-icon-map/releases/tag/v1.0.2
[1.0.1]: https://github.com/cwit-ae/currency-icon-map/releases/tag/v1.0.1
[1.0.0]: https://github.com/cwit-ae/currency-icon-map/releases/tag/v1.0.0
