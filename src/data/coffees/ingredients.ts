import type { Ingredient } from '../types';

export const ingredients: Record<string, Ingredient> = {
  espresso: { color: '#2b1109', pace: 0.5, streams: 2, thickness: 0.062 },
  crema: { color: '#b87434', pace: 0, streams: 0, thickness: 0, foam: true },
  'steamed-milk': { color: '#ecd2ac', pace: 0.24, streams: 1, thickness: 0.27 },
  'cold-milk': { color: '#fbf1e1', pace: 0.21, streams: 1, thickness: 0.3 },
  'milk-foam': { color: '#fff8ec', pace: 0.29, streams: 1, thickness: 0.42, foam: true },
  coffee: { color: '#35170b', pace: 0.2, streams: 1, thickness: 0.2 },
  'long-coffee': { color: '#401d0e', pace: 0.2, streams: 1, thickness: 0.2 },
  'light-coffee': { color: '#a8752b', pace: 0.3, streams: 1, thickness: 0.14 },
  'milk-coffee': { color: '#a87548', pace: 0.24, streams: 1, thickness: 0.24 },
  water: { color: '#b4cdd2', pace: 0.2, streams: 1, thickness: 0.22 },
  chocolate: { color: '#4b2110', pace: 0.42, streams: 1, thickness: 0.16 },
  caramel: { color: '#b4661c', pace: 0.42, streams: 1, thickness: 0.12 },
  syrup: { color: '#dba85a', pace: 0.42, streams: 1, thickness: 0.12 },
  'condensed-milk': { color: '#f3dcae', pace: 0.45, streams: 1, thickness: 0.16 },
  cream: { color: '#fff4e0', pace: 0.35, streams: 1, thickness: 0.34, foam: true },
  whipped: { color: '#b9824a', pace: 0.35, streams: 1, thickness: 0.4, foam: true },
};
