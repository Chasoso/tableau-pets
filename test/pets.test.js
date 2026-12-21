import assert from 'node:assert/strict';
import test from 'node:test';
import { readName, saveName } from '../public/core/pet.js';
import { blackCat } from '../public/pets/black-cat/definition.js';
import { defaultPet, pets, readSelectedPet, saveSelectedPet } from '../public/pets/index.js';

test('the tabby and black cat retain separate names and selection', () => {
  assert.deepEqual(pets.map((pet) => pet.id), ['cat', 'black-cat']);

  const values = new Map([['tableau-pets.name', 'Komugi']]);
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.equal(readSelectedPet(storage), defaultPet);
  assert.equal(readName(storage, blackCat), 'くろ');

  assert.deepEqual(saveName(storage, 'すみ', blackCat), { name: 'すみ' });
  assert.equal(saveSelectedPet(storage, blackCat), true);
  assert.equal(readSelectedPet(storage), blackCat);
  assert.equal(readName(storage, blackCat), 'すみ');
  assert.equal(readName(storage, defaultPet), 'Komugi');
  assert.equal(saveSelectedPet(storage, defaultPet), true);
  assert.equal(readSelectedPet(storage), defaultPet);
});

test('an unknown or unavailable saved pet falls back to the tabby', () => {
  assert.equal(readSelectedPet({ getItem: () => 'unknown-pet' }), defaultPet);
  const unavailable = () => { throw new Error('Storage unavailable'); };
  assert.equal(readSelectedPet({ getItem: unavailable }), defaultPet);
  assert.equal(saveSelectedPet({ setItem: unavailable }, blackCat), false);
});

test('the black cat changes the artwork but shares the tabby’s animation and motion', () => {
  const { url, ...sprite } = blackCat.sprite;
  const { url: tabbyUrl, ...tabbySprite } = defaultPet.sprite;
  assert.notEqual(url, tabbyUrl);
  assert.deepEqual(sprite, tabbySprite);
  assert.equal(blackCat.activities, defaultPet.activities);
  assert.equal(blackCat.initialActivity, defaultPet.initialActivity);
  assert.equal(blackCat.pettingActivity, defaultPet.pettingActivity);
});
