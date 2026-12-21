const activities = {
  walking: { duration: 5600, next: 'sitting', speed: 26 },
  sitting: { duration: 3600, next: 'sleeping', speed: 0 },
  sleeping: { duration: 7200, next: 'walking', speed: 0 },
  petted: { duration: 1800, next: 'walking', speed: 0 },
};

const WALK_FRAME_MS = 125;

function spriteFrame({ activity, elapsed }, reducedMotion = false) {
  if (reducedMotion) return activity === 'sleeping' ? 10 : 6;

  switch (activity) {
    case 'walking':
      return Math.floor(elapsed / WALK_FRAME_MS) % 4;
    case 'sitting':
      if (elapsed < 360) return 4 + Math.floor(elapsed / 120);
      return elapsed % 1800 >= 1640 ? 7 : 6;
    case 'sleeping':
      if (elapsed < 180) return 8;
      if (elapsed < 420) return 9;
      if (elapsed >= activities.sleeping.duration - 220) return 5;
      if (elapsed >= activities.sleeping.duration - 460) return 8;
      return Math.floor((elapsed - 420) / 800) % 2 === 0 ? 10 : 11;
    case 'petted':
      if (elapsed < 150) return 5;
      return elapsed < 380 ? 7 : 6;
  }
}

export const cat = {
  id: 'cat',
  label: '茶トラ',
  defaultName: 'こむぎ',
  // Preserve the storage key used by earlier versions of Tableau Pets.
  nameKey: 'tableau-pets.name',
  initialActivity: 'walking',
  pettingActivity: 'petted',
  activities,
  sprite: {
    url: new URL('./frames.png', import.meta.url).href,
    columns: 4,
    rows: 3,
    aspectRatio: '95 / 82',
    frame: spriteFrame,
  },
};
