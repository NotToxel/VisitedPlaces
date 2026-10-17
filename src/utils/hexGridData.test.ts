import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../data/countries';
import { hexGridData } from './hexGridData';

// These places are represented by islands, including countries sharing islands.
const islands = new Set(`ATA ATG AUS BHS BHR BRB BRN CPV COM CUB CYP DMA DOM
  FJI GRL GRD HTI ISL IDN IRL JAM JPN KIR MDG MDV MLT MHL MUS FSM NZL NRU
  PLW PNG PHL KNA LCA VCT WSM STP SYC SGP SLB LKA TWN TLS TON TTO TUV GBR VUT`.split(/\s+/));
const codes = Object.keys(hexGridData);

// Check shared edges in rendered space, independently of the authored coordinates.
function touches(a: string, b: string): boolean {
  const first = hexGridData[a];
  const second = hexGridData[b];
  const dx = first.x - second.x + (first.y % 2 - second.y % 2) / 2;
  const dy = (first.y - second.y) * 1.5;
  return Math.abs(Math.hypot(dx * Math.sqrt(3), dy) - Math.sqrt(3)) < 0.001;
}

function connectedComponents(group: string[]): string[][] {
  const remaining = new Set(group);
  const components: string[][] = [];
  while (remaining.size) {
    const component = [remaining.values().next().value!];
    remaining.delete(component[0]);
    for (const code of component) {
      for (const other of remaining) {
        if (touches(code, other)) {
          remaining.delete(other);
          component.push(other);
        }
      }
    }
    components.push(component);
  }
  return components;
}

describe('hex cartogram geography', () => {
  it('keeps every tile distinct and tied to a known country', () => {
    const occupied = codes.map(code => `${hexGridData[code].x},${hexGridData[code].y}`);
    expect(new Set(occupied).size).toBe(codes.length);
    for (const [code, tile] of Object.entries(hexGridData)) {
      // The existing cartogram also includes Greenland and Antarctica as landmarks.
      expect(COUNTRIES.some(country => country.id === code) || ['ATA', 'GRL'].includes(code), code).toBe(true);
      expect(Number.isInteger(tile.x) && Number.isInteger(tile.y), code).toBe(true);
      expect(tile.name.length, code).toBeGreaterThan(0);
    }
  });

  it('forms exactly two mainland landmasses: the Americas and Afro-Eurasia', () => {
    const mainland = codes.filter(code => !islands.has(code));
    const groups = connectedComponents(mainland);
    expect(groups).toHaveLength(2);
    const americas = mainland.filter(code => COUNTRIES.find(country => country.id === code)?.continent.endsWith('America'));
    expect(groups.find(group => group.includes('USA'))?.sort()).toEqual(americas.sort());
  });

  it('keeps each continental mainland connected within its own silhouette', () => {
    for (const continent of ['Europe', 'Asia', 'Africa', 'North America', 'South America']) {
      const group = codes.filter(code => !islands.has(code) && COUNTRIES.find(country => country.id === code)?.continent === continent);
      expect(connectedComponents(group), continent).toHaveLength(1);
    }
  });

  it('leaves a sea gap between every island tile and the mainland', () => {
    const mainland = codes.filter(code => !islands.has(code));
    for (const island of islands) {
      expect(mainland.filter(code => touches(island, code)), island).toEqual([]);
    }
  });

  it('preserves the intercontinental land bridges and shared island borders', () => {
    for (const [a, b] of [['CAN', 'USA'], ['USA', 'MEX'], ['PAN', 'COL'], ['EGY', 'ISR'], ['RUS', 'FIN'], ['IRL', 'GBR'], ['HTI', 'DOM'], ['IDN', 'BRN'], ['IDN', 'TLS']]) {
      expect(touches(a, b), `${a}–${b}`).toBe(true);
    }
  });
});
