import assert from 'node:assert/strict';
import test from 'node:test';
import * as engine from '../public/core/pet.js';
import { defaultPet } from '../public/pets/index.js';

const { defaultName: DEFAULT_NAME, nameKey: NAME_KEY, sprite } = defaultPet;
const { normalizeName } = engine;
const newPet = () => engine.newPet(defaultPet);
const petCat = (pet) => engine.petAnimal(pet, defaultPet);
const advancePet = (pet, elapsed, width) => engine.advancePet(pet, elapsed, width, defaultPet);
const readName = (storage) => engine.readName(storage, defaultPet);
const saveName = (storage, name) => engine.saveName(storage, name, defaultPet);
const spriteFrame = sprite.frame;

test('the cat moves while walking, rests in place, and resumes walking', () => {
  const walking = advancePet(newPet(), 1000, 200);
  assert.equal(walking.position, 26);

  const sitting = advancePet(walking, 4600, 200);
  assert.equal(sitting.activity, 'sitting');
  const sleeping = advancePet(sitting, 3600, 200);
  assert.equal(sleeping.activity, 'sleeping');
  assert.equal(sleeping.position, sitting.position);

  const awake = advancePet(sleeping, 7400, 200);
  assert.equal(awake.activity, 'walking');
  assert.ok(awake.position > sleeping.position);
});

test('the cat reflects at either edge, including several turns per update', () => {
  const right = advancePet(newPet(), 1000, 20);
  assert.equal(right.direction, -1);
  assert.equal(right.position, 14);

  const left = advancePet(right, 1000, 20);
  assert.equal(left.direction, 1);
  assert.equal(left.position, 12);

  const narrow = advancePet(newPet(), 1000, 3);
  assert.equal(narrow.position, 2);
});

test('resizing the room clamps the cat even when it is resting', () => {
  const sitting = advancePet(newPet(), 5600, 200);
  assert.equal(advancePet(sitting, 0, 25).position, 25);
  assert.equal(advancePet(sitting, 200, 0).position, 0);
});

test('petting wakes the cat and repeated petting restarts its reaction', () => {
  const sleeping = advancePet(newPet(), 9200, 200);
  const petted = petCat(sleeping);
  assert.equal(petted.activity, 'petted');
  assert.equal(petted.position, sleeping.position);
  const pettedAgain = petCat(advancePet(petted, 1500, 200));
  assert.equal(advancePet(pettedAgain, 1799, 200).activity, 'petted');
  assert.equal(advancePet(pettedAgain, 1800, 200).activity, 'walking');
});

test('the name round-trips through persistent storage', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key), setItem: (key, name) => values.set(key, name) };
  assert.equal(readName(storage), DEFAULT_NAME);
  assert.deepEqual(saveName(storage, '　そら 🐈  '), { name: 'そら 🐈' });
  assert.equal(values.get(NAME_KEY), 'そら 🐈');
  assert.equal(readName(storage), 'そら 🐈');
  assert.deepEqual(saveName(storage, '　 '), { error: 'empty' });
  assert.equal(readName(storage), 'そら 🐈');
});

test('name length is bounded without splitting a surrogate pair', () => {
  assert.equal(normalizeName('猫'.repeat(19) + '🐈' + '猫'), '猫'.repeat(19) + '🐈');
});

test('unavailable storage falls back and reports names that could not persist', () => {
  const unavailable = () => { throw new Error('Storage unavailable'); };
  const storage = { getItem: unavailable, setItem: unavailable };
  assert.equal(readName(storage), DEFAULT_NAME);
  assert.deepEqual(saveName(storage, 'むぎ'), { name: 'むぎ', error: 'storage' });
});

test('walking alternates four illustrated leg poses and loops at the next stride', () => {
  const frames = [0, 125, 250, 375, 500].map((time) => {
    const pet = advancePet(newPet(), time, 200);
    return spriteFrame(pet);
  });
  assert.deepEqual(frames, [0, 1, 2, 3, 0]);
});

test('sitting lowers the cat, then holds its sitting pose with brief blinks', () => {
  const frames = [0, 120, 240, 900, 1680, 1850].map((elapsed) => {
    return spriteFrame({ activity: 'sitting', elapsed });
  });
  assert.deepEqual(frames, [4, 5, 6, 6, 7, 6]);
});

test('sleep uses settling, breathing and waking poses in sequence', () => {
  const frames = [0, 180, 420, 1220, 2020, 6750, 7100].map((elapsed) => {
    return spriteFrame({ activity: 'sleeping', elapsed });
  });
  assert.deepEqual(frames, [8, 9, 10, 11, 10, 8, 5]);
});

test('petting changes poses while reduced motion uses just a settled pose', () => {
  const petted = petCat(newPet());
  assert.equal(spriteFrame(petted), 5);
  assert.equal(spriteFrame(advancePet(petted, 200, 200)), 7);
  assert.equal(spriteFrame(advancePet(petted, 400, 200)), 6);
  assert.equal(spriteFrame(petted, true), 6);
  assert.equal(spriteFrame(advancePet(newPet(), 375, 200), true), 6);
  assert.equal(spriteFrame(advancePet(newPet(), 10420, 200), true), 10);
});

test('the shared engine supports another pet with its own activities and name', () => {
  const rabbit = {
    defaultName: 'Rabbit',
    nameKey: 'tableau-pets.rabbit.name',
    initialActivity: 'hopping',
    pettingActivity: 'perking',
    activities: {
      hopping: { duration: 900, speed: 40, next: 'resting' },
      resting: { duration: 800, speed: 0, next: 'hopping' },
      perking: { duration: 200, speed: 0, next: 'hopping' },
    },
  };
  const bunny = engine.advancePet(engine.newPet(rabbit), 1000, 100, rabbit);
  assert.deepEqual(bunny, { activity: 'resting', elapsed: 100, position: 36, direction: 1 });
  assert.equal(engine.petAnimal(bunny, rabbit).activity, 'perking');

  const values = new Map([[NAME_KEY, 'Komugi']]);
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.equal(engine.readName(storage, rabbit), 'Rabbit');
  assert.deepEqual(engine.saveName(storage, 'Flopsy', rabbit), { name: 'Flopsy' });
  assert.equal(engine.readName(storage, defaultPet), 'Komugi');
  assert.equal(engine.readName(storage, rabbit), 'Flopsy');
});
