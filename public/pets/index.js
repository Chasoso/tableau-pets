import { blackCat } from './black-cat/definition.js';
import { cat } from './cat/definition.js';

export const defaultPet = cat;
export const pets = [cat, blackCat];
const SELECTION_KEY = 'tableau-pets.active-pet';

export function readSelectedPet(storage) {
  try {
    const id = storage.getItem(SELECTION_KEY);
    return pets.find((pet) => pet.id === id) ?? defaultPet;
  } catch {
    return defaultPet;
  }
}

export function saveSelectedPet(storage, pet) {
  try {
    storage.setItem(SELECTION_KEY, pet.id);
    return true;
  } catch {
    return false;
  }
}
