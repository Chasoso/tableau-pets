import { advancePet, newPet, petAnimal, readName, saveName } from './core/pet.js';
import { pets, readSelectedPet, saveSelectedPet } from './pets/index.js';
import { registerTitleBarEditor, SETTINGS_ICON } from './title-bar.js';

const byId = (id) => document.getElementById(id);
const connection = byId('connection');
const panel = byId('pet-room');
const room = byId('room');
const track = byId('track');
const petButton = byId('pet');
const petArt = petButton.querySelector('.pet-art');
const feedback = byId('feedback');
const nameForm = byId('name-form');
const nameInput = byId('name-input');
const petOptions = byId('pet-options');
const nameMessage = byId('name-message');
const settingsButton = byId('pet-settings');
const cancelName = byId('cancel-name');
const controls = byId('controls');

// Accessing window.localStorage itself can fail in an embedded webview.
const storage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

function setSprite(element, { url, columns, rows }) {
  element.style.backgroundImage = `url("${url}")`;
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
}

function startRoom(tableau) {
  let activePet = readSelectedPet(storage);
  let name = readName(storage, activePet);
  let pet = newPet(activePet);
  let lastFrame;
  let frame;
  let trackWidth = 0;
  let drawnSprite;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    const { columns, rows, frame: spriteFrame } = activePet.sprite;
    room.toggleAttribute('data-petted', pet.activity === activePet.pettingActivity);
    petButton.style.setProperty('--position', `${reducedMotion.matches ? trackWidth / 2 : pet.position}px`);
    petButton.style.setProperty('--direction', pet.direction);

    const sprite = spriteFrame(pet, reducedMotion.matches);
    if (sprite !== drawnSprite) {
      const column = sprite % columns;
      const row = Math.floor(sprite / columns);
      petArt.style.backgroundPosition = `${column * 100 / Math.max(1, columns - 1)}% ${row * 100 / Math.max(1, rows - 1)}%`;
      drawnSprite = sprite;
    }
  }

  function measureTrack() {
    trackWidth = Math.max(0, track.clientWidth - petButton.offsetWidth);
    pet = advancePet(pet, 0, trackWidth, activePet);
    render();
  }

  function tick(time) {
    const elapsed = lastFrame === undefined ? 0 : Math.min(time - lastFrame, 100);
    lastFrame = time;
    pet = advancePet(pet, elapsed, trackWidth, activePet);
    render();
    frame = requestAnimationFrame(tick);
  }

  function stopAnimation() {
    cancelAnimationFrame(frame);
    frame = undefined;
    lastFrame = undefined;
  }

  function syncAnimation() {
    if (document.hidden) {
      stopAnimation();
    } else if (frame === undefined) {
      frame = requestAnimationFrame(tick);
    }
  }

  let hasTitleBarEditor = false;
  let draftPet;
  const draftNames = new Map();

  function showActivePet() {
    setSprite(petArt, activePet.sprite);
    petButton.style.aspectRatio = activePet.sprite.aspectRatio;
    petButton.setAttribute('aria-label', `${name}をなでる`);
    drawnSprite = undefined;
  }

  const options = pets.map((definition) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-button pet-option';
    button.title = definition.label;
    button.setAttribute('aria-label', definition.label);

    const thumbnail = document.createElement('span');
    thumbnail.className = 'pet-thumbnail';
    thumbnail.setAttribute('aria-hidden', 'true');
    setSprite(thumbnail, definition.sprite);
    button.append(thumbnail);
    petOptions.append(button);
    button.addEventListener('click', () => {
      draftNames.set(draftPet.id, nameInput.value);
      editPet(definition);
    });
    return { definition, button };
  });

  function editPet(definition) {
    draftPet = definition;
    nameInput.value = draftNames.get(definition.id) ??
      (definition === activePet ? name : readName(storage, definition));
    nameInput.removeAttribute('aria-invalid');
    nameMessage.textContent = '';
    for (const option of options) {
      option.button.setAttribute('aria-pressed', String(option.definition === definition));
    }
  }

  function closeEditor() {
    nameForm.hidden = true;
    syncEditorControls();
    (hasTitleBarEditor ? petButton : settingsButton).focus({ preventScroll: true });
  }

  function syncEditorControls() {
    controls.hidden = hasTitleBarEditor && nameForm.hidden;
    settingsButton.hidden = hasTitleBarEditor || !nameForm.hidden;
    settingsButton.setAttribute('aria-expanded', String(!nameForm.hidden));
  }

  function openEditor() {
    if (!nameForm.hidden) {
      nameInput.focus();
      return;
    }
    draftNames.clear();
    editPet(activePet);
    nameForm.hidden = false;
    syncEditorControls();
    nameInput.focus();
    nameInput.select();
  }

  settingsButton.insertAdjacentHTML('afterbegin', SETTINGS_ICON);
  settingsButton.addEventListener('click', openEditor);
  cancelName.addEventListener('click', closeEditor);
  nameForm.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeEditor();
  });
  nameForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = saveName(storage, nameInput.value, draftPet);
    const empty = result.error === 'empty';
    nameInput.setAttribute('aria-invalid', String(empty));
    if (empty) {
      nameMessage.textContent = '名前を入力してください。';
      nameInput.focus();
      return;
    }
    const switched = draftPet !== activePet;
    const saved = !result.error && saveSelectedPet(storage, draftPet);
    if (switched) {
      activePet = draftPet;
      pet = newPet(activePet);
    }
    name = result.name;
    showActivePet();
    measureTrack();
    if (saved) closeEditor();
    nameMessage.textContent = saved
      ? 'ペットの設定を保存しました。'
      : '設定を変更しました。端末への保存はできませんでした。';
  });

  petButton.addEventListener('click', () => {
    pet = petAnimal(pet, activePet);
    feedback.textContent = `${name}が喜んでいます。`;
    render();
  });

  showActivePet();
  connection.hidden = true;
  panel.hidden = false;
  new ResizeObserver(measureTrack).observe(track);
  measureTrack();
  document.addEventListener('visibilitychange', syncAnimation);
  window.addEventListener('pagehide', stopAnimation);
  window.addEventListener('pageshow', syncAnimation);
  syncAnimation();
  registerTitleBarEditor(tableau, openEditor).then((registered) => {
    hasTitleBarEditor = registered;
    syncEditorControls();
  });
}

async function initialize() {
  const preview = new URLSearchParams(window.location.search).has('preview');
  if (!preview) {
    try {
      await window.tableau.extensions.initializeAsync();
    } catch (error) {
      console.error(error);
      connection.textContent = 'Tableau に接続できませんでした。サイドペインを開き直してください。';
      return;
    }
  }
  startRoom(preview ? undefined : window.tableau);
}

initialize();
