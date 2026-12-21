export const NAME_LIMIT = 20;

export function newPet({ initialActivity }) {
  return { activity: initialActivity, elapsed: 0, position: 0, direction: 1 };
}

export function petAnimal(pet, { pettingActivity }) {
  return { ...pet, activity: pettingActivity, elapsed: 0 };
}

export function advancePet(pet, milliseconds, availableWidth, { activities }) {
  const width = Math.max(0, availableWidth);
  let { activity, elapsed, position, direction } = pet;
  position = Math.max(0, Math.min(position, width));
  let remaining = Math.max(0, milliseconds);

  while (remaining > 0) {
    const { duration, next, speed } = activities[activity];
    const step = Math.min(remaining, duration - elapsed);
    if (speed > 0 && width > 0) {
      const distance = speed * step / 1000;
      const phase = (direction === 1 ? position : 2 * width - position) + distance;
      const wrapped = phase % (2 * width);
      direction = wrapped < width ? 1 : -1;
      position = direction === 1 ? wrapped : 2 * width - wrapped;
    }

    elapsed += step;
    remaining -= step;
    if (elapsed === duration) {
      activity = next;
      elapsed = 0;
    }
  }

  return { activity, elapsed, position, direction };
}

export function normalizeName(value) {
  return Array.from(value.trim()).slice(0, NAME_LIMIT).join('');
}

export function readName(storage, { nameKey, defaultName }) {
  try {
    return normalizeName(storage.getItem(nameKey) ?? '') || defaultName;
  } catch {
    return defaultName;
  }
}

export function saveName(storage, value, { nameKey }) {
  const name = normalizeName(value);
  if (!name) return { error: 'empty' };
  try {
    storage.setItem(nameKey, name);
    return { name };
  } catch {
    return { name, error: 'storage' };
  }
}
