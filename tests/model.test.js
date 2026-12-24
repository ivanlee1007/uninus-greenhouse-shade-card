import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEVICE_TYPES,
  normalizeConfig,
  configForSave,
  applyEditorChange,
  resolveShadeState,
  resolveDeviceState,
  zoneFor,
  thresholdBounds,
  positionLabel,
  confidenceLabel,
  formatLux,
  formatTriggered,
  resolveCausalChain,
  aggregateResult,
  isValidEntity,
  renderRulesTemplate,
  effectiveGroups,
  entityDomain,
} from '../src/model.js';

test('DEVICE_TYPES ships shade in v1', () => {
  assert.deepEqual([...DEVICE_TYPES], ['shade']);
});

test('normalizeConfig fills defaults and coerces types', () => {
  const c = normalizeConfig({ title: ' 外遮蔭 ', cover: 'cover.wai_zhe_yin', scale_max: '18000', show_gauge: false, device_type: 'fan' });
  assert.equal(c.title, '外遮蔭');
  assert.equal(c.cover, 'cover.wai_zhe_yin');
  assert.equal(c.scale_max, 18000);
  assert.equal(c.show_gauge, false);
  assert.equal(c.device_type, 'shade');
  assert.equal(c.type, 'custom:uninus-greenhouse-shade-card');
});

test('normalizeConfig handles garbage input', () => {
  const c = normalizeConfig(null);
  assert.equal(c.device_type, 'shade');
  assert.equal(c.scale_max, 24000);
  assert.equal(c.show_details, false);
  assert.equal(c.unit, 'lx');
});

test('normalizeConfig: theme defaults to auto and validates', () => {
  assert.equal(normalizeConfig({}).theme, 'auto');
  assert.equal(normalizeConfig({ theme: 'dark' }).theme, 'dark');
  assert.equal(normalizeConfig({ theme: 'light' }).theme, 'light');
  assert.equal(normalizeConfig({ theme: 'neon' }).theme, 'auto');
});

test('normalizeConfig: light_label defaults empty and trims', () => {
  assert.equal(normalizeConfig({}).light_label, '');
  assert.equal(normalizeConfig({ light_label: '  自訂光照  ' }).light_label, '自訂光照');
});

test('normalizeConfig: rules_text defaults empty and trims', () => {
  assert.equal(normalizeConfig({}).rules_text, '');
  assert.equal(normalizeConfig({ rules_text: '  自訂規則  ' }).rules_text, '自訂規則');
});

test('normalizeConfig: rules_font_size defaults 0, coerces positive int, clamps invalid to 0', () => {
  assert.equal(normalizeConfig({}).rules_font_size, 0);
  assert.equal(normalizeConfig({ rules_font_size: '14' }).rules_font_size, 14);
  assert.equal(normalizeConfig({ rules_font_size: 16.7 }).rules_font_size, 17);
  assert.equal(normalizeConfig({ rules_font_size: 0 }).rules_font_size, 0);
  assert.equal(normalizeConfig({ rules_font_size: -5 }).rules_font_size, 0);
  assert.equal(normalizeConfig({ rules_font_size: 'abc' }).rules_font_size, 0);
});

test('renderRulesTemplate substitutes states() entity values (方案 A lightweight template)', () => {
  const states = {
    'input_number.close_th': { state: '18000', attributes: {} },
    'sensor.lux': { state: '12345.6', attributes: { friendly_name: '溫室光照計' } },
  };
  // entity state, thousands-formatted
  assert.equal(
    renderRulesTemplate(`光照度 > {{ states('input_number.close_th') }} lx 時關閉`, states),
    '光照度 > 18,000 lx 時關閉',
  );
  // attribute access
  assert.equal(
    renderRulesTemplate(`光源：{{ states('sensor.lux').attributes.friendly_name }}`, states),
    '光源：溫室光照計',
  );
  // decimal formatting
  assert.equal(renderRulesTemplate(`{{ states('sensor.lux') }}`, states), '12,345.6');
  // multiple substitutions in one string
  assert.equal(
    renderRulesTemplate(`開 {{ states('input_number.close_th') }} 關 {{ states('sensor.lux') }}`, states),
    '開 18,000 關 12,345.6',
  );
  // missing entity -> em dash; non-numeric state stays as-is
  assert.equal(renderRulesTemplate(`{{ states('sensor.nope') }}`, states), '—');
  assert.equal(renderRulesTemplate(`{{ states('automation.x') }}`, { 'automation.x': { state: 'on', attributes: {} } }), 'on');
  // no {{ -> unchanged
  assert.equal(renderRulesTemplate('純文字規則', states), '純文字規則');
  // full Jinja2 ({% %}) is out of scope: only states() resolves, the rest stays literal
  assert.equal(renderRulesTemplate(`{% if x %}{{ states('sensor.lux') }}{% endif %}`, states), `{% if x %}12,345.6{% endif %}`);
});

test('resolveShadeState: lightName from sensor friendly_name', () => {
  const states = { 'sensor.lux': { state: '12000', attributes: { friendly_name: '溫室光照計' } } };
  const s = resolveShadeState(states, normalizeConfig({ light_sensor: 'sensor.lux' }));
  assert.equal(s.lightName, '溫室光照計');
  const none = resolveShadeState({}, normalizeConfig({ light_sensor: 'sensor.lux' }));
  assert.equal(none.lightName, null);
});

test('configForSave round-trips through normalizeConfig', () => {
  const saved = configForSave({ cover: 'cover.x', title: 'T' });
  assert.equal(saved.cover, 'cover.x');
  assert.equal(saved.title, 'T');
  assert.equal(saved.type, 'custom:uninus-greenhouse-shade-card');
});

test('applyEditorChange only touches known keys', () => {
  const c = normalizeConfig({});
  const next = applyEditorChange(c, { property: 'cover', value: 'cover.a' });
  assert.equal(next.cover, 'cover.a');
  const ignored = applyEditorChange(c, { property: 'evil', value: 'x' });
  assert.equal(ignored.evil, undefined);
});

test('isValidEntity matches domain.entity', () => {
  assert.equal(isValidEntity('cover.wai_zhe_yin'), true);
  assert.equal(isValidEntity('input_number.outer_shade_open_th'), true);
  assert.equal(isValidEntity('not an entity'), false);
  assert.equal(isValidEntity(''), false);
});

test('thresholdBounds sorts open/close regardless of order', () => {
  assert.deepEqual(thresholdBounds(8000, 18000), { low: 8000, high: 18000 });
  assert.deepEqual(thresholdBounds(15000, 8000), { low: 8000, high: 15000 });
  assert.equal(thresholdBounds(null, 18000), null);
});

test('zoneFor: below / between / above + unknown', () => {
  assert.equal(zoneFor(5000, 8000, 18000), 'green');
  assert.equal(zoneFor(12000, 8000, 18000), 'amber');
  assert.equal(zoneFor(20000, 8000, 18000), 'red');
  assert.equal(zoneFor(5000, 15000, 8000), 'green');
  assert.equal(zoneFor(16000, 15000, 8000), 'red');
  assert.equal(zoneFor(null, 8000, 18000), 'unknown');
  assert.equal(zoneFor(12000, null, 18000), 'unknown');
});

test('resolveShadeState reads cover / light / thresholds / automation', () => {
  const states = {
    'cover.wai_zhe_yin': { state: 'open', attributes: { current_position: 50, coverage_position: 50, position_confidence: 'estimated' } },
    'sensor.light': { state: '12000' },
    'input_number.open_th': { state: '8000' },
    'input_number.close_th': { state: '18000' },
    'automation.outer_shade': { state: 'on', attributes: { last_triggered: '2026-12-17T14:20:00' } },
  };
  const config = normalizeConfig({ cover: 'cover.wai_zhe_yin', light_sensor: 'sensor.light', threshold_open: 'input_number.open_th', threshold_close: 'input_number.close_th', automation: 'automation.outer_shade' });
  const s = resolveShadeState(states, config);
  assert.equal(s.covers.length, 1);
  assert.equal(s.covers[0].coverage, 50);
  assert.equal(s.covers[0].openness, 50);
  assert.equal(s.covers[0].confidence, 'estimated');
  assert.equal(s.moving, false);
  assert.equal(s.lux, 12000);
  assert.equal(s.openTh, 8000);
  assert.equal(s.closeTh, 18000);
  assert.equal(s.lastTriggered, '2026-12-17T14:20:00');
  assert.equal(s.automationState, 'on');
  assert.equal(s.automationOn, true);
});

test('resolveShadeState: automation off and missing', () => {
  const off = resolveShadeState({ 'automation.x': { state: 'off' } }, normalizeConfig({ automation: 'automation.x' }));
  assert.equal(off.automationState, 'off');
  assert.equal(off.automationOn, false);
  const none = resolveShadeState({}, normalizeConfig({ automation: 'automation.x' }));
  assert.equal(none.hasAutomation, false);
  assert.equal(none.automationOn, false);
});

test('resolveShadeState: switch entity works as the automation source (on/off, no last_triggered)', () => {
  const on = resolveShadeState(
    { 'switch.shade_auto': { state: 'on', attributes: {} } },
    normalizeConfig({ automation: 'switch.shade_auto' }),
  );
  assert.equal(on.hasAutomation, true);
  assert.equal(on.automationState, 'on');
  assert.equal(on.automationOn, true);
  assert.equal(on.lastTriggered, null);   // a switch has no last_triggered attribute
  const off = resolveShadeState(
    { 'switch.shade_auto': { state: 'off' } },
    normalizeConfig({ automation: 'switch.shade_auto' }),
  );
  assert.equal(off.automationState, 'off');
  assert.equal(off.automationOn, false);
});

test('entityDomain extracts the domain prefix for service dispatch', () => {
  assert.equal(entityDomain('automation.outer_shade'), 'automation');
  assert.equal(entityDomain('switch.shade_auto'), 'switch');
  assert.equal(entityDomain('no-dot'), '');
  assert.equal(entityDomain(''), '');
  assert.equal(entityDomain(null), '');
});

test('resolveShadeState: coverage falls back to 100 - current_position', () => {
  const s = resolveShadeState({ 'cover.x': { state: 'closed', attributes: { current_position: 0 } } }, normalizeConfig({ cover: 'cover.x' }));
  assert.equal(s.covers[0].coverage, 100);
});

test('resolveShadeState: moving state + estimated confidence default', () => {
  const s = resolveShadeState({ 'cover.x': { state: 'closing', attributes: {} } }, normalizeConfig({ cover: 'cover.x' }));
  assert.equal(s.moving, true);
  assert.equal(s.covers[0].confidence, 'estimated');
});

test('resolveShadeState: configured-but-missing cover yields unknown', () => {
  const s = resolveShadeState({}, normalizeConfig({ cover: 'cover.missing' }));
  assert.equal(s.hasCover, true);              // a cover IS configured
  assert.equal(s.covers[0].coverage, null);    // but the entity is absent -> unknown
  assert.equal(s.covers[0].confidence, 'unknown');
});

test('resolveDeviceState dispatches by device_type', () => {
  const s = resolveDeviceState('shade', {}, normalizeConfig({}));
  assert.equal(s.deviceType, 'shade');
});

test('positionLabel maps coverage to big / sub', () => {
  assert.equal(positionLabel(0).big, '全開');
  assert.equal(positionLabel(5).big, '全開');
  assert.equal(positionLabel(50).big, '半開');
  assert.equal(positionLabel(95).big, '全關');
  assert.equal(positionLabel(null).big, '—');
  assert.equal(positionLabel(null).unknown, true);
});

test('confidenceLabel maps levels', () => {
  assert.equal(confidenceLabel('calibrated'), '已校正');
  assert.equal(confidenceLabel('estimated'), '估算');
  assert.equal(confidenceLabel('unknown'), '未知');
});

test('formatLux uses thousands separators', () => {
  assert.equal(formatLux(12000), '12,000');
  assert.equal(formatLux(8000), '8,000');
  assert.equal(formatLux(null), '—');
});

test('formatTriggered renders HH:MM + relative ago', () => {
  const now = new Date('2026-12-17T16:20:00');
  const r = formatTriggered('2026-12-17T14:20:00', now);
  assert.equal(r.time, '14:20');
  assert.equal(r.ago, '2 小時前');
  assert.deepEqual(formatTriggered(null), { time: '—', ago: '' });
});

test('resolveCausalChain derives reason from zone + result from position', () => {
  const state = { lux: 12000, openTh: 8000, closeTh: 18000, covers: [{ coverage: 50 }], lastTriggered: '2026-12-17T14:20:00' };
  const chain = resolveCausalChain(state, new Date('2026-12-17T16:20:00'));
  assert.equal(chain.zone, 'amber');
  assert.equal(chain.reason, '光照在遲滯區 · 維持');
  assert.equal(chain.result, '半開');
  assert.equal(chain.time, '14:20');
  assert.equal(chain.derived, true);
});

test('resolveShadeState resolves multiple covers independently', () => {
  const states = {
    'cover.north': { state: 'open', attributes: { coverage_position: 50, position_confidence: 'estimated', friendly_name: '北區遮蔭' } },
    'cover.south': { state: 'open', attributes: { coverage_position: 0, position_confidence: 'calibrated', friendly_name: '南區遮蔭' } },
    'cover.west': { state: 'closing', attributes: { coverage_position: 60 } },
  };
  const s = resolveShadeState(states, normalizeConfig({ covers: ['cover.north', 'cover.south', 'cover.west'] }));
  assert.equal(s.covers.length, 3);
  assert.equal(s.covers[0].name, '北區遮蔭');
  assert.equal(s.covers[0].coverage, 50);
  assert.equal(s.covers[1].name, '南區遮蔭');
  assert.equal(s.covers[1].confidence, 'calibrated');
  assert.equal(s.covers[2].name, 'cover.west');  // no friendly_name -> entity id
  assert.equal(s.covers[2].moving, true);
  assert.equal(s.moving, true);                   // any cover moving
});

test('normalizeConfig: covers list dedupes + falls back to legacy cover', () => {
  assert.deepEqual(normalizeConfig({ covers: ['cover.a', 'cover.a', 'cover.b', 'bad'] }).covers, ['cover.a', 'cover.b']);
  assert.deepEqual(normalizeConfig({ cover: 'cover.x' }).covers, ['cover.x']);
  assert.deepEqual(normalizeConfig({}).covers, []);
  assert.deepEqual(normalizeConfig({ covers: [], cover: 'cover.x' }).covers, []);  // explicit empty covers wins over legacy
});

test('resolver skips empty cover placeholders (editor in-progress rows)', () => {
  const s = resolveShadeState(
    { 'cover.a': { state: 'open', attributes: { coverage_position: 50 } } },
    normalizeConfig({ covers: ['cover.a', ''] }),
  );
  assert.equal(s.covers.length, 1);
  assert.equal(s.covers[0].entity, 'cover.a');
});

test('aggregateResult: single cover uses position label, multiple aggregate', () => {
  assert.equal(aggregateResult([{ coverage: 50 }]), '半開');
  assert.equal(aggregateResult([{ coverage: 0 }]), '全開');
  assert.equal(aggregateResult([]), '—');
  assert.equal(aggregateResult([{ coverage: 50 }, { coverage: 0 }, { coverage: 60 }]), '3 遮蔭：1 全開 · 2 半開');
  assert.equal(aggregateResult([{ coverage: 95 }, { coverage: 5 }, { coverage: null }]), '3 遮蔭：1 全開 · 1 全關 · 1 未知');
});

test('resolveCausalChain aggregates result for multiple covers', () => {
  const state = { lux: 12000, openTh: 8000, closeTh: 18000, covers: [{ coverage: 0 }, { coverage: 50 }], lastTriggered: null };
  const chain = resolveCausalChain(state, new Date('2026-12-17T16:20:00'));
  assert.equal(chain.result, '2 遮蔭：1 全開 · 1 半開');
});

test('effectiveGroups: no groups -> single implicit group from flat covers + global inputs', () => {
  const c = normalizeConfig({
    covers: ['cover.north', 'cover.south'],
    light_sensor: 'sensor.lux',
    threshold_open: 'input_number.open_th',
    threshold_close: 'input_number.close_th',
    automation: 'automation.x',
  });
  const gs = effectiveGroups(c);
  assert.equal(gs.length, 1);
  assert.equal(gs[0].name, '');
  assert.deepEqual(gs[0].covers, ['cover.north', 'cover.south']);
  assert.equal(gs[0].light_sensor, 'sensor.lux');
  assert.equal(gs[0].threshold_open, 'input_number.open_th');
  assert.equal(gs[0].threshold_close, 'input_number.close_th');
  assert.equal(gs[0].automation, 'automation.x');
});

test('effectiveGroups: per-group overrides win, empty fields inherit global', () => {
  const c = normalizeConfig({
    light_sensor: 'sensor.global',
    threshold_open: 'input_number.global_open',
    threshold_close: 'input_number.global_close',
    automation: 'automation.global',
    groups: [
      { name: '北區', covers: ['cover.north'], light_sensor: 'sensor.north', automation: 'automation.north' },
      { name: '南區', covers: ['cover.south'], threshold_open: 'input_number.south_open', threshold_close: 'input_number.south_close' },
    ],
  });
  const gs = effectiveGroups(c);
  assert.equal(gs.length, 2);
  // 北區：overrides light + automation, inherits thresholds
  assert.equal(gs[0].name, '北區');
  assert.deepEqual(gs[0].covers, ['cover.north']);
  assert.equal(gs[0].light_sensor, 'sensor.north');
  assert.equal(gs[0].automation, 'automation.north');
  assert.equal(gs[0].threshold_open, 'input_number.global_open');   // inherited
  assert.equal(gs[0].threshold_close, 'input_number.global_close'); // inherited
  // 南區：overrides thresholds, inherits light + automation
  assert.equal(gs[1].name, '南區');
  assert.equal(gs[1].light_sensor, 'sensor.global');                 // inherited
  assert.equal(gs[1].automation, 'automation.global');               // inherited
  assert.equal(gs[1].threshold_open, 'input_number.south_open');
  assert.equal(gs[1].threshold_close, 'input_number.south_close');
});

test('effectiveGroups: legacy single cover -> one implicit group', () => {
  const c = normalizeConfig({ cover: 'cover.wai_zhe_yin', light_sensor: 'sensor.lux' });
  const gs = effectiveGroups(c);
  assert.equal(gs.length, 1);
  assert.deepEqual(gs[0].covers, ['cover.wai_zhe_yin']);
  assert.equal(gs[0].light_sensor, 'sensor.lux');
});

test('effectiveGroups: group covers dedupe + drop invalid like flat covers', () => {
  const c = normalizeConfig({
    groups: [{ name: 'A', covers: ['cover.a', 'cover.a', 'bad'] }],
  });
  const gs = effectiveGroups(c);
  assert.equal(gs.length, 1);
  assert.deepEqual(gs[0].covers, ['cover.a']);
});

test('effectiveGroups: per-group light_label is independent (no global inheritance)', () => {
  const c = normalizeConfig({
    light_label: 'global label',
    groups: [
      { name: 'A', covers: ['cover.a'], light_label: 'north light' },
      { name: 'B', covers: ['cover.b'] },
    ],
  });
  const gs = effectiveGroups(c);
  assert.equal(gs[0].light_label, 'north light');
  assert.equal(gs[1].light_label, '');  // empty -> render falls back to sensor name
});