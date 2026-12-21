export const SETTINGS_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="#666666">
  <path stroke-width="1.8" stroke-linecap="square"
    d="M8 2.1v1.6m0 8.6v1.6M2.1 8h1.6m8.6 0h1.6M3.83 3.83l1.13 1.13m6.08 6.08 1.13 1.13m0-8.34-1.13 1.13m-6.08 6.08-1.13 1.13"/>
  <circle cx="8" cy="8" r="4.35" stroke-width="1.45"/>
  <circle cx="8" cy="8" r="1.3" stroke-width="1.2"/>
</svg>`;

export async function registerTitleBarEditor(tableau, openEditor) {
  const ui = tableau?.extensions?.ui;
  // The shipped 1.18.1 bundle does not expose these two enums on window.tableau.
  const targetMenu = tableau?.ApiMenuType?.DialogTitleBar ?? 'dialog-title-bar';
  const eventType = tableau?.TableauEventType?.MenuItemClicked;
  const iconType = tableau?.MenuIconType?.Svg ?? 'svg';
  if (!ui?.appendMenuItemAsync || !eventType) return false;

  let removeListener;
  let itemId;
  try {
    removeListener = ui.addEventListener(eventType, (event) => {
      if (itemId && event.target === targetMenu && event.menuItemId === itemId) openEditor();
    });
    itemId = await ui.appendMenuItemAsync(targetMenu, {
      displayName: 'ペットの設定',
      icon: { type: iconType, contents: SETTINGS_ICON },
    });
  } catch {
    // Preview and hosts that reject the native API retain the in-pane button.
  }
  if (itemId) return true;
  removeListener?.();
  return false;
}
