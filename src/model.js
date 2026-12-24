// UNiNUS Greenhouse Shade Card — model / pure logic.
//
// Extensibility: the card is device-type agnostic. Each `device_type` maps to a
// resolver that turns (hass.states, config) into a common view model. v1 ships
// the `shade` resolver; future devices (rollup, fan, skylight) add a resolver
// here + a DEVICE_TYPES entry, without touching the card/editor skeleton.

export const DEVICE_TYPES = Object.freeze(['shade']);

export const THEME_OPTIONS = Object.freeze([
  { value: 'auto', label: '自動跟隨 HA 主題' },
  { value: 'light', label: '亮色' },
  { value: 'dark', label: '暗色' },
]);
const THEME_VALUES = new Set(THEME_OPTIONS.map((option) => option.value));

export const DEFAULT_CONFIG = Object.freeze({
  type: 'custom:uninus-greenhouse-shade-card',
  title: '',
  theme: 'auto',
  device_type: 'shade',
  cover: '',
  covers: [],
  groups: [],
  light_sensor: '',
  automation: '',
  threshold_open: '',
  threshold_close: '',
  scale_max: 24000,
  unit: 'lx',
  light_label: '',
  rules_text: '',
  rules_font_size: 0,
  show_gauge: true,
  show_last_action: true,
  show_confidence: true,
  draggable_thresholds: true,
  show_details: false,
});

export const GRID_OPTIONS = Object.freeze({ columns: 'full', min_columns: 4 });

const ENTITY_PATTERN = /^[a-z_]+\.[a-z0-9_]+$/;
const CONFIDENCE_LEVELS = new Set(['calibrated', 'estimated', 'unknown']);
const CONFIG_KEYS = Object.keys(DEFAULT_CONFIG).filter((key) => key !== 'type');

export function isValidEntity(value) {
  return typeof value === 'string' && ENTITY_PATTERN.test(value.trim());
}

// Domain prefix of an entity id (e.g. 'automation.outer_shade' -> 'automation').
// The 自動化 field accepts automation.* or switch.*; the card toggles it through
// the entity's OWN domain service (automation.turn_on/off, switch.turn_on/off),
// so the dispatch domain is read from the id instead of being hardcoded.
export function entityDomain(entityId) {
  const s = typeof entityId === 'string' ? entityId.trim() : '';
  const dot = s.indexOf('.');
  return dot > 0 ? s.slice(0, dot) : '';
}

function str(value, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback;
}

function bool(value, fallback) {
  return typeof value === 'boolean' ? value : fallback;
}

function firstFinite(...values) {
  for (const value of values) {
    if (value === null || value === undefined || value === '') continue;
    const num = Number(value);
    if (Number.isFinite(num)) return num;
  }
  return null;
}

// Effective cover list. When a `covers` array is present it is the source of truth
// (empty strings are kept as editor placeholders; the resolver filters them out).
// Legacy configs without a `covers` key fall back to the single `cover`.
function normalizeCoverList(covers, cover) {
  if (!Array.isArray(covers)) return isValidEntity(cover) ? [String(cover).trim()] : [];
  const seen = new Set();
  const list = [];
  for (const raw of covers) {
    const s = String(raw ?? '').trim();
    if (s === '') { list.push(s); continue; }
    if (isValidEntity(s) && !seen.has(s)) { seen.add(s); list.push(s); }
  }
  return list;
}

// Control groups: each group is a complete control loop (light + thresholds +
// automation + its covers). Per-group fields left empty inherit the global value.
// Backward compat: with no `groups`, the flat covers/cover + global inputs form a
// single implicit group, so legacy configs render exactly as before.
function normalizeGroupsInput(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map((g) => {
    const grp = (g && typeof g === 'object') ? g : {};
    return {
      name: str(grp.name),
      light_label: str(grp.light_label),
      covers: normalizeCoverList(grp.covers, grp.cover),
      light_sensor: str(grp.light_sensor),
      threshold_open: str(grp.threshold_open),
      threshold_close: str(grp.threshold_close),
      automation: str(grp.automation),
    };
  });
}

export function normalizeConfig(input) {
  const value = input && typeof input === 'object' ? input : {};
  const scaleMax = Number(value.scale_max);
  const rulesFontSize = Number(value.rules_font_size);
  return {
    type: DEFAULT_CONFIG.type,
    title: str(value.title),
    theme: THEME_VALUES.has(value.theme) ? value.theme : 'auto',
    device_type: DEVICE_TYPES.includes(value.device_type) ? value.device_type : 'shade',
    cover: str(value.cover),
    covers: normalizeCoverList(value.covers, value.cover),
    groups: normalizeGroupsInput(value.groups),
    light_sensor: str(value.light_sensor),
    automation: str(value.automation),
    threshold_open: str(value.threshold_open),
    threshold_close: str(value.threshold_close),
    scale_max: Number.isFinite(scaleMax) && scaleMax > 0 ? Math.round(scaleMax) : DEFAULT_CONFIG.scale_max,
    unit: str(value.unit, DEFAULT_CONFIG.unit),
    light_label: str(value.light_label),
    rules_text: str(value.rules_text),
    rules_font_size: Number.isFinite(rulesFontSize) && rulesFontSize > 0 ? Math.round(rulesFontSize) : 0,
    show_gauge: bool(value.show_gauge, true),
    show_last_action: bool(value.show_last_action, true),
    show_confidence: bool(value.show_confidence, true),
    draggable_thresholds: bool(value.draggable_thresholds, true),
    show_details: bool(value.show_details, false),
  };
}

export function configForSave(config) {
  return { ...normalizeConfig(config) };
}

export function applyEditorChange(config, change) {
  const next = { ...normalizeConfig(config) };
  const { property, value } = change || {};
  if (CONFIG_KEYS.includes(property)) next[property] = value;
  return normalizeConfig(next);
}

// Resolve the effective control groups: each group's light_sensor / thresholds /
// automation fall back to the global value when left empty. With no `groups`, the
// flat covers/cover + global inputs form a single implicit group (legacy configs
// and the common single-zone case render exactly as before).
export function effectiveGroups(config) {
  const g = config && typeof config === 'object' ? config : {};
  const raw = Array.isArray(g.groups) ? g.groups : [];
  const pick = (groupValue, globalValue) => {
    const v = str(groupValue);
    return v !== '' ? v : str(globalValue);
  };
  if (raw.length > 0) {
    return raw.map((grp) => ({
      name: str(grp.name),
      light_label: str(grp.light_label),
      covers: normalizeCoverList(grp.covers, grp.cover),
      light_sensor: pick(grp.light_sensor, g.light_sensor),
      threshold_open: pick(grp.threshold_open, g.threshold_open),
      threshold_close: pick(grp.threshold_close, g.threshold_close),
      automation: pick(grp.automation, g.automation),
    }));
  }
  return [{
    name: '',
    light_label: '',
    covers: normalizeCoverList(g.covers, g.cover),
    light_sensor: str(g.light_sensor),
    threshold_open: str(g.threshold_open),
    threshold_close: str(g.threshold_close),
    automation: str(g.automation),
  }];
}

// ---- device state resolvers (the extensibility point) ----

// Shade cover semantics (from uninus-greenhouse-rollup):
//   current_position  = 開啓率 (100 = 完全收回/無遮蔭, 0 = 完全展開)
//   coverage_position = 遮蔭部署 (0 = 無遮蔭/全開, 100 = 完全部署/全關)
//   position_confidence = calibrated | estimated | unknown
export function resolveShadeState(states, config) {
  const data = states || {};
  const entities = (Array.isArray(config.covers) && config.covers.length
    ? config.covers
    : (config.cover ? [config.cover] : [])).filter(isValidEntity);
  const covers = entities.map((entity) => {
    const cover = data[entity];
    const attrs = (cover && cover.attributes) || {};
    let coverage = firstFinite(attrs.coverage_position);
    const openness = firstFinite(attrs.current_position);
    if (coverage === null && openness !== null) coverage = 100 - openness;
    const confidence = CONFIDENCE_LEVELS.has(attrs.position_confidence)
      ? attrs.position_confidence
      : cover
        ? 'estimated'
        : 'unknown';
    const moving = cover?.state === 'opening' || cover?.state === 'closing';
    const rawName = attrs.friendly_name;
    const name = typeof rawName === 'string' && rawName.trim() ? rawName.trim() : entity;
    return { entity, name, coverage, openness, confidence, moving, state: cover?.state ?? null };
  });
  const light = data[config.light_sensor];
  const openTh = data[config.threshold_open];
  const closeTh = data[config.threshold_close];
  const automation = data[config.automation];

  return {
    deviceType: 'shade',
    covers,
    hasCover: covers.length > 0,
    moving: covers.some((c) => c.moving),
    lux: firstFinite(light?.state),
    lightName: typeof light?.attributes?.friendly_name === 'string' ? light.attributes.friendly_name : null,
    openTh: firstFinite(openTh?.state),
    closeTh: firstFinite(closeTh?.state),
    lastTriggered: automation?.attributes?.last_triggered ?? null,
    hasAutomation: Boolean(automation),
    automationState: automation?.state ?? null,
    automationOn: automation?.state === 'on',
  };
}

const RESOLVERS = Object.freeze({ shade: resolveShadeState });

export function resolveDeviceState(deviceType, states, config) {
  const resolver = RESOLVERS[deviceType] || resolveShadeState;
  return resolver(states, config);
}

// ---- light gauge / threshold interpretation ----

// Order-independent bounds so both outer (open<close) and inner (open>close)
// shade threshold pairs render the same way: green = below both, red = above both.
export function thresholdBounds(openTh, closeTh) {
  if (!Number.isFinite(openTh) || !Number.isFinite(closeTh)) return null;
  return { low: Math.min(openTh, closeTh), high: Math.max(openTh, closeTh) };
}

export function zoneFor(lux, openTh, closeTh) {
  const bounds = thresholdBounds(openTh, closeTh);
  if (!bounds || !Number.isFinite(lux)) return 'unknown';
  if (lux < bounds.low) return 'green';
  if (lux > bounds.high) return 'red';
  return 'amber';
}

export function positionLabel(coverage) {
  if (!Number.isFinite(coverage)) return { big: '—', sub: '位置未知', unknown: true };
  const value = Math.round(coverage);
  if (coverage <= 10) return { big: '全開', sub: '無遮蔭部署', unknown: false };
  if (coverage >= 90) return { big: '全關', sub: '完全部署', unknown: false };
  return { big: '半開', sub: `遮蔭部署 ${value}%`, unknown: false };
}

export function confidenceLabel(confidence) {
  return { calibrated: '已校正', estimated: '估算', unknown: '未知' }[confidence] || '未知';
}

export function formatLux(value) {
  return Number.isFinite(value) ? Number(value).toLocaleString('en-US') : '—';
}

export function formatTriggered(iso, now) {
  if (!iso) return { time: '—', ago: '' };
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { time: '—', ago: '' };
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ref = now ? new Date(now) : new Date();
  const diffMs = ref.getTime() - date.getTime();
  const min = Math.round(diffMs / 60000);
  let ago = '';
  if (min >= 0 && min < 1) ago = '剛觸發';
  else if (min >= 1 && min < 60) ago = `${min} 分鐘前`;
  else if (min >= 60 && min < 60 * 24) ago = `${Math.round(min / 60)} 小時前`;
  else ago = `${Math.floor(min / (60 * 24))} 天前`;
  return { time: `${hh}:${mm}`, ago };
}

// ---- causal chain (last action) ----
// v1: shade is single-driver (light), so the reason is faithfully derived from
// the current light position vs thresholds. Multi-driver devices (rollup:
// rain/wind/temp) would need per-event provenance — that is a later phase.
export function aggregateResult(covers) {
  const list = covers || [];
  if (list.length === 0) return '—';
  if (list.length === 1) return positionLabel(list[0].coverage).big;
  let open = 0, half = 0, closed = 0, unknown = 0;
  for (const c of list) {
    const cov = c.coverage;
    if (!Number.isFinite(cov)) { unknown += 1; continue; }
    if (cov <= 10) open += 1;
    else if (cov >= 90) closed += 1;
    else half += 1;
  }
  const parts = [];
  if (open) parts.push(`${open} 全開`);
  if (half) parts.push(`${half} 半開`);
  if (closed) parts.push(`${closed} 全關`);
  if (unknown) parts.push(`${unknown} 未知`);
  return `${list.length} 遮蔭：${parts.join(' · ')}`;
}

export function resolveCausalChain(state, now) {
  const zone = zoneFor(state.lux, state.openTh, state.closeTh);
  const reason = {
    green: '光照低於開啟門檻',
    amber: '光照在遲滯區 · 維持',
    red: '光照高於關閉門檻',
    unknown: '光照或門檻資料不完整',
  }[zone];
  const result = aggregateResult(state.covers);
  const triggered = formatTriggered(state.lastTriggered, now);
  return { zone, reason, result, time: triggered.time, ago: triggered.ago, derived: true };
}

// ---- editable rules text: lightweight client-side template (方案 A) ----
//
// HA's `{{ }}` templates are Jinja2 rendered server-side by HA Core; a custom
// card cannot run the Jinja2 engine in the browser. This is a deliberately tiny
// client-side substitute: it resolves the `states('entity')` and
// `states('entity').attributes.attr` patterns from the live hass states object so
// user-editable rules can embed real entity values (and stay live on every hass
// update). Full Jinja2 (conditionals, loops, filters, math) is out of scope —
// use a HA template sensor for that.

function formatStateValue(val) {
  const m = String(val).match(/^(-?)(\d+)(\.\d+)?$/);
  if (!m) return String(val);
  return m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || '');
}

export function renderRulesTemplate(text, states) {
  if (typeof text !== 'string' || text.indexOf('{{') === -1) return text;
  return text.replace(
    /\{\{\s*states\(\s*['"]([^'"]+)['"]\s*\)\s*(?:\.\s*attributes\s*\.\s*([A-Za-z0-9_]+)\s*)?\}\}/g,
    (match, entityId, attr) => {
      const st = states && typeof states === 'object' ? states[entityId] : null;
      if (!st) return '—';
      const val = attr ? (st.attributes ? st.attributes[attr] : undefined) : st.state;
      if (val == null || val === '') return '—';
      return formatStateValue(val);
    },
  );
}