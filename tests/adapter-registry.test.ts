/**
 * Guards the adapters' generated icon registries.
 *
 * The adapters must reference icons statically (`Icons.Foo`) so bundlers can
 * tree-shake the icon library. That is only safe if each registry covers every
 * icon a currency can resolve to, so assert both directions: nothing missing,
 * and nothing extra that would add weight for consumers.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import * as LucideIcons from 'lucide-react';
import * as TablerIcons from '@tabler/icons-react';
import * as FaSolid from '@fortawesome/free-solid-svg-icons';
import * as HeroOutline from '@heroicons/react/24/outline';
import * as HeroSolid from '@heroicons/react/24/solid';
import * as HeroMini from '@heroicons/react/20/solid';

import { LUCIDE_REGISTRY } from '../src/adapters/registry/lucide.generated';
import { TABLER_REGISTRY } from '../src/adapters/registry/tabler.generated';
import { FONTAWESOME_REGISTRY } from '../src/adapters/registry/fontawesome.generated';
import {
  HEROICONS_OUTLINE,
  HEROICONS_SOLID,
  HEROICONS_MINI,
} from '../src/adapters/registry/heroicons.generated';
import { listCurrencies, resolveIconName } from '../src/index';
import type { IconLibrary } from '../src/types';

type Registry = Readonly<Record<string, unknown>>;

const CASES: [string, IconLibrary, Registry, unknown][] = [
  ['lucide', 'lucide', LUCIDE_REGISTRY, LucideIcons],
  ['tabler', 'tabler', TABLER_REGISTRY, TablerIcons],
  ['fontawesome', 'fontawesome', FONTAWESOME_REGISTRY, FaSolid],
  ['heroicons outline', 'heroicons', HEROICONS_OUTLINE, HeroOutline],
  ['heroicons solid', 'heroicons', HEROICONS_SOLID, HeroSolid],
  ['heroicons mini', 'heroicons', HEROICONS_MINI, HeroMini],
];

describe.each(CASES)('%s registry', (_label, library, registry, upstream) => {
  const queries = [...listCurrencies().map((c) => c.code), 'not-a-currency'];
  const needed = new Set(queries.map((q) => resolveIconName(q, library, { case: 'pascal' })));

  it('contains exactly the icons currencies can resolve to', () => {
    expect(Object.keys(registry).sort()).toEqual([...needed].sort());
  });

  it('maps every name to the matching upstream export', () => {
    for (const name of needed) {
      expect(registry[name]).toBeDefined();
      expect(registry[name]).toBe((upstream as Registry)[name]);
    }
  });
});

describe('adapter sources stay tree-shakeable', () => {
  it.each(['lucide', 'tabler', 'fontawesome', 'heroicons'])(
    '%s adapter does not import an icon namespace',
    (name) => {
      const src = readFileSync(resolve(__dirname, `../src/adapters/${name}.tsx`), 'utf8');
      const namespaces = [...src.matchAll(/^import \* as \w+ from '([^']+)'/gm)].map((m) => m[1]);
      expect(namespaces).toEqual(['react']);
    },
  );
});
