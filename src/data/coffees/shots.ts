// The espresso each drink needs, so the machine can open ready for it. The machine makes normal shots, so
// drinks with a shorter or longer one (ristretto, lungo, piccolo latte and galão) are left out.
import { YIELD, type Basket, type Roast } from '../../engine/machine/brew';
import { drinks } from './drinks';
import { recipes } from './recipes';

export interface DrinkShot { id: string; name: string; roast: Roast; basket: Basket }

export const shots: DrinkShot[] = recipes.flatMap(({ id, roast }) => {
  const drink = drinks.find((d) => d.id === id)!, shot = drink.layers.find((l) => l.ingredient === 'espresso');
  const basket = ([7, 18] as Basket[]).find((b) => shot?.ml === YIELD[b]);
  return basket ? [{ id, name: drink.name, roast, basket }] : [];
});
