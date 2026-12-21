import assert from 'node:assert/strict';
import test from 'node:test';
import { registerTitleBarEditor, SETTINGS_ICON } from '../public/title-bar.js';

const menu = 'dialog-title-bar';
const eventType = 'menu-item-clicked';

function host(ui) {
  return {
    extensions: { ui },
    TableauEventType: { MenuItemClicked: eventType },
  };
}

test('only the registered native settings button opens the name editor', async () => {
  let onClick;
  let opens = 0;
  const tableau = host({
    addEventListener(type, listener) {
      assert.equal(type, eventType);
      onClick = listener;
    },
    async appendMenuItemAsync(target, options) {
      assert.equal(target, menu);
      assert.equal(options.displayName, 'ペットの設定');
      assert.equal(options.icon.type, 'svg');
      assert.equal(options.icon.contents, SETTINGS_ICON);
      return 'pencil-1';
    },
  });

  assert.equal(await registerTitleBarEditor(tableau, () => { opens += 1; }), true);
  onClick({ target: 'another-menu', menuItemId: 'pencil-1' });
  onClick({ target: menu, menuItemId: 'another-item' });
  onClick({ target: menu, menuItemId: 'pencil-1' });
  assert.equal(opens, 1);
});

test('unsupported or rejected title bar registration retains the in-pane gear', async () => {
  assert.equal(await registerTitleBarEditor(undefined, () => {}), false);
  let removed = false;
  const tableau = host({
    addEventListener() {
      return () => { removed = true; };
    },
    async appendMenuItemAsync() {
      throw new Error('Unsupported');
    },
  });
  assert.equal(await registerTitleBarEditor(tableau, () => {}), false);
  assert.equal(removed, true);
});
