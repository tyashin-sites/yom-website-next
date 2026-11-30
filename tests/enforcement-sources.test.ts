import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SOURCES } from '../src/lib/sources';

// The 2025 enforcement cases name real companies. Each one must cite the
// regulator's own release, and the copy must stay inside what it says.
const PRIMARY: Record<string, string> = {
  healthline: 'oag.ca.gov',
  gpcSweep: 'oag.ca.gov',
  tractorSupply: 'cppa.ca.gov',
  cppaHonda: 'cppa.ca.gov',
  toddSnyder: 'cppa.ca.gov',
};

describe('enforcement-case sources', () => {
  for (const [id, host] of Object.entries(PRIMARY)) {
    it(`${id} links the regulator (${host})`, () => {
      expect(new URL(SOURCES[id].url).hostname).toBe(host);
    });
  }

  it('Honda and Todd Snyder cite their own, different releases', () => {
    expect(SOURCES.cppaHonda.url).toMatch(/20250312/);
    expect(SOURCES.toddSnyder.url).toMatch(/20250506/);
  });

  it('/why-yom does not claim Healthline had a GPC detector', () => {
    const page = readFileSync(path.resolve(__dirname, '../src/app/why-yom/page.tsx'), 'utf8');
    expect(page).not.toMatch(/GPC detector/i);
    expect(page).toMatch(/unchecking a box turned off tracking cookies/);
  });
});
