import { cat } from '../cat/definition.js';

export const blackCat = {
  ...cat,
  id: 'black-cat',
  label: '黒猫',
  defaultName: 'くろ',
  nameKey: 'tableau-pets.black-cat.name',
  sprite: {
    ...cat.sprite,
    url: new URL('./frames.png', import.meta.url).href,
  },
};
