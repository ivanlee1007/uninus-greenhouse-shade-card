import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
async function source(path) {
  return readFile(new URL(path, root), 'utf8');
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('card exposes Home Assistant custom-card lifecycle', async () => {
  const text = await source('src/card.js');
  for (const marker of ['getConfigElement', 'getStubConfig', 'getGridOptions', 'connectedCallback', 'disconnectedCallback', 'setConfig']) {
    assert.match(text, new RegExp(marker));
  }
});

test('card and editor use native Web Components (no Lit) to avoid HA Lit patch corruption', async () => {
  const card = await source('src/card.js');
  const editor = await source('src/editor.js');
  assert.doesNotMatch(card, /from ['"]lit['"]/);
  assert.doesNotMatch(editor, /from ['"]lit['"]/);
  assert.match(card, /extends HTMLElement/);
  assert.match(editor, /extends HTMLElement/);
});

test('gauge thresholds are draggable via pointer + keyboard and write back through input_number service', async () => {
  const text = await source('src/card.js');
  for (const marker of ["callService('input_number'", 'set_value', 'pointerdown', 'pointermove', 'pointerup', 'keydown', 'role="slider"', 'aria-valuenow', '_canDrag', 'is_admin']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
});

test('drag uses targeted gauge paint so grip DOM (pointer capture) is never rebuilt mid-drag', async () => {
  const text = await source('src/card.js');
  assert.match(text, /_paintGauge/);
  assert.match(text, /_onPointerMove[\s\S]*?_paintGauge/);
  // the pointermove path must not call the full _render()
  const moveBody = text.slice(text.indexOf('_onPointerMove('), text.indexOf('_onPointerUp('));
  assert.doesNotMatch(moveBody, /this\._render\(\)/);
});

test('editor exposes domain-filtered entity pickers and config-changed', async () => {
  const text = await source('src/editor.js');
  for (const marker of ['ha-entity-picker', 'includeDomains', 'config-changed', 'value-changed', 'device_type', 'threshold_open', 'threshold_close', 'light_sensor', 'automation']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
});

test('index registers card, editor and visual picker metadata', async () => {
  const text = await source('src/index.js');
  assert.match(text, /customElements\.define/);
  assert.match(text, /uninus-greenhouse-shade-card-editor/);
  assert.match(text, /window\.customCards/);
  assert.match(text, /UNiNUS Greenhouse Shade Card/);
  assert.match(text, /preview:\s*true/);
});

test('model keeps the device-resolver architecture for future device types', async () => {
  const text = await source('src/model.js');
  for (const marker of ['DEVICE_TYPES', 'resolveShadeState', 'resolveDeviceState', 'RESOLVERS']) {
    assert.match(text, new RegExp(marker));
  }
});

test('header 自動 pill toggles the automation/switch entity through its own domain service, with confirmation before turning off', async () => {
  const text = await source('src/card.js');
  for (const marker of ['toggle-automation', 'entityDomain(entityId)', 'turn_on', 'turn_off', 'confirm-auto-off', 'cancel-auto-off', '_renderAutoOffConfirm', 'aria-pressed']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
  // the service domain is derived from the entity id, so automation.* and switch.* both dispatch correctly
  assert.match(text, /callService\(domain, turnOn \? 'turn_on' : 'turn_off'/);
});

test('automation field accepts automation.* and switch.* in both the global and per-group pickers', async () => {
  const editor = await source('src/editor.js');
  const hits = editor.match(/\['automation', 'switch'\]/g) || [];
  assert.ok(hits.length >= 2, `expected global + group automation pickers to allow switch, found ${hits.length}`);
  assert.match(editor, /自動化 · automation\.\*／switch\.\*/);
});

test('card and editor support the light/dark/auto background theme option', async () => {
  const card = await source('src/card.js');
  const editor = await source('src/editor.js');
  for (const marker of ['theme-light', 'theme-dark', 'theme-auto']) {
    assert.match(card, new RegExp(escapeRe(marker)));
  }
  assert.match(editor, /THEME_OPTIONS/);
  assert.match(editor, /data-property="theme"/);
});

test('light gauge caption defaults to the sensor name with a user-editable override', async () => {
  const card = await source('src/card.js');
  const editor = await source('src/editor.js');
  assert.match(card, /_lightCaption/);
  assert.match(card, /light_label/);
  assert.doesNotMatch(card, /四區平均/);
  assert.match(editor, /light_label/);
});

test('card type scales with container width via one clamp() base, using inline-size (never full size containment)', async () => {
  const text = await source('src/card.js');
  // width-based container query keeps intrinsic height; full `size` containment would collapse it
  assert.match(text, /container-type:\s*inline-size/);
  assert.ok(!text.includes('container-type:size'), 'must be inline-size, not size containment');
  assert.doesNotMatch(text, /cqh/);
  // a single --fs base drives every font size (proportional scaling, easy to tune)
  assert.match(text, /--fs:\s*clamp\(/);
  assert.match(text, /calc\(var\(--fs\)\s*\*/);
});

test('details drawer open-state is preserved across re-renders (hass updates rebuild the shadow DOM)', async () => {
  const text = await source('src/card.js');
  // _render must capture the drawer state before the innerHTML rebuild and restore it after
  assert.match(text, /querySelector\('details'\)/);
  assert.match(text, /\.open = true/);
});

test('threshold drag asks for confirmation before writing (guards against mis-drag)', async () => {
  const text = await source('src/card.js');
  for (const marker of ['_confirmTh', '_renderThresholdConfirm', 'confirm-th', 'cancel-th', '_commitThresholdConfirm', '_dismissThresholdConfirm', '_writeThreshold', '_dragOriginal']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
});

test('card renders a per-cover list for multiple covers and an aggregate causal result', async () => {
  const text = await source('src/card.js');
  for (const marker of ['_renderCoverList', '_renderSingleCover', '遮蔭狀態', 'state.covers', '套用全部']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
});

test('editor supports a multi-cover list (add/remove rows of cover entity pickers)', async () => {
  const text = await source('src/editor.js');
  for (const marker of ['_coverField', '_coverPicker', 'add-cover', 'remove-cover', 'data-cover-index', 'covers']) {
    assert.match(text, new RegExp(escapeRe(marker)));
  }
});

test('rules drawer text is user-editable (rules_text) with an optional font-size override', async () => {
  const card = await source('src/card.js');
  const editor = await source('src/editor.js');
  // both card and editor reference the new rules config keys
  for (const marker of ['rules_text', 'rules_font_size']) {
    assert.match(card, new RegExp(escapeRe(marker)));
    assert.match(editor, new RegExp(escapeRe(marker)));
  }
  // the editor gained a textarea helper for multi-line rules
  assert.match(editor, /_textarea/);
  // the drawer summary is now just 規則 (the 資料 paragraph was removed)
  assert.doesNotMatch(card, /規則 · 資料/);
  assert.match(card, /<summary>規則<\/summary>/);
});

test('editable rules support lightweight states() template substitution (方案 A)', async () => {
  const card = await source('src/card.js');
  const model = await source('src/model.js');
  assert.match(model, /export function renderRulesTemplate/);
  assert.match(model, /formatStateValue/);
  assert.match(card, /renderRulesTemplate/);
});

test('index keeps the pre-rename causal-card tag as a registered alias', async () => {
  const text = await source('src/index.js');
  assert.match(text, /LEGACY_CARD_TAG='uninus-greenhouse-causal-card'/);
  assert.match(text, /customElements\.define\(LEGACY_CARD_TAG/);
});

test('dragged threshold capsule stacks above the resting capsule (close values stay readable)', async () => {
  const text = await source('src/card.js');
  // The two gauge capsules share z-index:4 at rest, so DOM order (green open chip
  // before red close chip) decides painting. While a grip is dragged its capsule
  // gets .live and must paint above the other capsule, never below it.
  assert.match(text, /\.gchip\{[^}]*z-index:4/);
  assert.match(text, /\.gchip\.live\{[^}]*z-index:5/);
  // .live is applied on pointerdown and removed on pointerup/cancel for the dragged chip only
  assert.match(text, /classList\.add\('live'\)/);
  assert.match(text, /classList\.remove\('live'\)/);
});
