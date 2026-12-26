import {
  GRID_OPTIONS,
  normalizeConfig,
  resolveDeviceState,
  effectiveGroups,
  entityDomain,
  zoneFor,
  positionLabel,
  confidenceLabel,
  formatLux,
  resolveCausalChain,
  renderRulesTemplate,
} from './model.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const STEP = 500;
const MIN_GAP = 2000;
const ZONE_COLOR = { green: 'var(--causal-green)', amber: 'var(--causal-amber)', red: 'var(--causal-red)', unknown: 'var(--secondary-text-color,#51636c)' };
const STATUS_TEXT = { green: '支持開啟', amber: '維持（遲滯）', red: '支持關閉', unknown: '資料不足' };

const SUN_SVG = '<svg class="la-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';

export class UninusGreenhouseShadeCard extends HTMLElement {

  static styles = `
    :host{display:block;min-width:0;container-type:inline-size}
    .causal-card{--fs:clamp(16px,4cqw,22px);--causal-green:#1f883d;--causal-amber:#c2810a;--causal-red:#d93a3a;
      position:relative;display:block;width:100%;box-sizing:border-box;padding:14px 16px 11px;border-radius:16px;
      background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);
      border:1px solid var(--divider-color,rgba(20,40,50,.1));box-shadow:var(--material-card-shadow,0 2px 6px rgba(20,40,50,.12));
      font-family:var(--paper-font-body1_-_font-family,"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif)}
    .causal-card *{box-sizing:border-box}
    .causal-card.theme-light{--card-background-color:#ffffff;--primary-text-color:#15262e;--secondary-text-color:#51636c;--divider-color:rgba(20,40,50,.1);--primary-color:#0a6ed1;--secondary-background-color:#eef1f3;--material-card-shadow:0 2px 6px rgba(20,40,50,.12);--causal-green:#1f883d;--causal-amber:#c2810a;--causal-red:#d93a3a}
    .causal-card.theme-dark{--card-background-color:oklch(20% 0.025 255);--primary-text-color:oklch(96% 0.01 255);--secondary-text-color:oklch(80% 0.025 255);--divider-color:oklch(31% 0.03 255);--primary-color:oklch(76% 0.135 235);--secondary-background-color:oklch(24% 0.025 255);--material-card-shadow:0 8px 28px rgba(0,0,0,.5);--causal-green:oklch(77% 0.17 162);--causal-amber:oklch(83% 0.15 85);--causal-red:oklch(71% 0.19 25);--cc-fab-a:#7f98ab;--cc-fab-b:#587488;--cc-fab-c:#486579;--cc-fab-edge:#a2b8c8}
    /* Dark-UI elevation ladder (current dark-UI guidance): ONE hue (blue-indigo 255), whisper chroma, each nesting level ~4-5 OKLCH lightness points lighter — page-floor darkest, card, then raised groups; crisp 1px borders (~1.2-1.6:1) draw boundaries instead of rainbow hues or harsh shadows. Decision log stays at group level with a whisper cyan tint + accent edge. Light mode untouched. */
    .causal-card.theme-dark .group-sec{background:oklch(24.5% 0.025 255);border-color:oklch(33% 0.03 255);box-shadow:inset 0 1px 0 oklch(100% 0 0 / .04)}
    .causal-card.theme-dark .la{background:color-mix(in srgb, var(--primary-color) 5%, oklch(24.5% 0.025 255));border-color:oklch(40% 0.06 235);border-left-color:var(--primary-color)}
    /* Quiet-the-normal: with a calm reading the status/calibration badges go neutral, so only amber/red (action needed) stand out. Green stays reserved for the live result and the reading. */
    .causal-card.theme-dark .status.green{background:color-mix(in srgb,var(--primary-text-color,#15262e) 7%,transparent);color:var(--secondary-text-color,#51636c)}
    .causal-card.theme-dark .conf.calibrated{background:color-mix(in srgb,var(--primary-text-color,#15262e) 7%,transparent);color:var(--secondary-text-color,#51636c)}
    .hdr{display:flex;align-items:center;gap:8px;margin-bottom:11px}
    .hdr .ico{width:calc(var(--fs)*1.2);height:calc(var(--fs)*1.2);flex:0 0 calc(var(--fs)*1.2);color:var(--causal-amber)}
    .hdr .title{font-size:calc(var(--fs)*1.15);font-weight:800;letter-spacing:.5px}
    .hdr .pills{margin-left:auto;display:flex;gap:6px}
    .hp{font-size:calc(var(--fs)*0.62);font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:.3px;white-space:nowrap}
    .hp.auto{background:color-mix(in srgb,var(--causal-green) 16%,transparent);color:var(--causal-green)}
    .hp.idle{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .hp.moving{background:color-mix(in srgb,var(--causal-amber) 18%,transparent);color:var(--causal-amber)}
    .hp.auto-off{background:color-mix(in srgb,var(--primary-text-color,#15262e) 10%,transparent);color:var(--secondary-text-color,#51636c)}
    button.hp{border:0;font-family:inherit;cursor:pointer;transition:filter .12s,transform .08s}
    button.hp:hover{filter:brightness(1.1)}
    button.hp:active{transform:scale(.95)}
    button.hp:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .auto-confirm-overlay{position:absolute;inset:0;z-index:30;display:grid;place-items:center;border-radius:16px}
    .auto-confirm-backdrop{position:absolute;inset:0;background:rgba(15,30,40,.5);border-radius:16px}
    .auto-confirm-dialog{position:relative;z-index:1;width:min(280px,86%);padding:14px;border-radius:12px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);box-shadow:0 10px 34px rgba(0,0,0,.32);font-size:calc(var(--fs)*0.7)}
    .auto-confirm-dialog h3{margin:0 0 6px;font-size:calc(var(--fs)*0.85)}
    .auto-confirm-dialog p{margin:0 0 12px;color:var(--secondary-text-color,#51636c);line-height:1.55}
    .auto-confirm-dialog .scope{margin:0 0 12px;font-size:calc(var(--fs)*0.7);font-weight:700;color:var(--causal-amber);background:color-mix(in srgb,var(--causal-amber) 12%,transparent);border-radius:7px;padding:5px 8px}
    .auto-confirm-actions{display:flex;gap:8px;justify-content:flex-end}
    .auto-confirm-actions button{font:inherit;font-size:calc(var(--fs)*0.7);font-weight:700;padding:6px 13px;border-radius:8px;border:1px solid var(--divider-color,#bbb);background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#15262e);cursor:pointer}
    .auto-confirm-actions .confirm-off{background:var(--causal-red);border-color:var(--causal-red);color:#fff}
    .auto-confirm-actions .confirm-th{background:var(--primary-color,#0a6ed1);border-color:var(--primary-color,#0a6ed1);color:#fff}
    .auto-confirm-actions button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .pos{display:flex;gap:calc(var(--fs)*0.8);align-items:center;margin:0 0 12px}
    .glyph{position:relative;width:calc(var(--fs)*2.6);height:calc(var(--fs)*3.35);flex:0 0 calc(var(--fs)*2.6)}
    .glyph .roller{position:absolute;top:0;left:0;right:0;height:calc(var(--fs)*0.42);border-radius:4px;z-index:2;background:linear-gradient(180deg,#bcc9d0,#94a6af);box-shadow:0 1px 2px rgba(20,40,50,.2)}
    .glyph .stage{position:absolute;top:calc(var(--fs)*0.42);left:0;right:0;bottom:0}
    .glyph .fabric{position:absolute;top:0;left:3px;right:3px;height:0;border-radius:0 0 2px 2px;background:linear-gradient(180deg,var(--cc-fab-a,#5b7682),var(--cc-fab-b,#3e5b67) 55%,var(--cc-fab-c,#33505c));box-shadow:0 3px 7px rgba(20,40,50,.22);transition:height .5s cubic-bezier(.2,.8,.2,1)}
    .glyph .fabric::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.5px;background:var(--cc-fab-edge,#27424d);border-radius:0 0 2px 2px}
    .glyph.unknown .fabric{opacity:.32}
    .pos-txt{min-width:0}
    .pos-txt .big-row{display:flex;align-items:baseline;gap:7px}
    .pos-txt .big{font-size:calc(var(--fs)*1.4);font-weight:800;line-height:1.05}
    .conf{font-size:calc(var(--fs)*0.6);font-weight:700;padding:1.5px 7px;border-radius:999px;white-space:nowrap}
    .conf.calibrated{background:color-mix(in srgb,var(--causal-green) 14%,transparent);color:var(--causal-green)}
    .conf.estimated{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .conf.unknown{background:color-mix(in srgb,var(--causal-red) 12%,transparent);color:var(--causal-red)}
    .pos-txt .sub{font-size:calc(var(--fs)*0.65);color:var(--secondary-text-color,#51636c);margin-top:3px;line-height:1.5}
    .sec-lbl{font-size:calc(var(--fs)*0.68);font-weight:700;color:var(--secondary-text-color,#51636c);margin:0 0 6px;letter-spacing:.3px}
    .covers{display:flex;flex-direction:column;gap:2px;margin:0 0 13px}
    .cov{display:flex;align-items:center;gap:11px;padding:7px 4px;border-radius:9px}
    .cov + .cov{border-top:1px solid var(--divider-color,rgba(20,40,50,.1))}
    .cov .glyph{width:calc(var(--fs)*1.35);height:calc(var(--fs)*1.8);flex:0 0 calc(var(--fs)*1.35)}
    .cov .glyph .roller{height:calc(var(--fs)*0.22)}
    .cov .glyph .stage{top:calc(var(--fs)*0.22)}
    .cov-txt{min-width:0;flex:1}
    .cov-name{font-size:calc(var(--fs)*0.85);font-weight:700;line-height:1.2}
    .cov-pos{font-size:calc(var(--fs)*0.72);color:var(--secondary-text-color,#51636c);margin-top:1px}
    .cov-pos b{color:var(--primary-text-color,#15262e);font-weight:700}
    .g-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:7px}
    .g-cap{font-size:calc(var(--fs)*0.68);color:var(--secondary-text-color,#51636c)}
    .g-val{font-size:calc(var(--fs)*1.35);font-weight:800;line-height:1}
    .g-val small{font-size:calc(var(--fs)*0.7);font-weight:600;color:var(--secondary-text-color,#51636c);margin-left:2px}
    .g-head .status{margin-left:auto}
    .status{display:inline-flex;align-items:center;gap:6px;font-size:calc(var(--fs)*0.7);font-weight:700;padding:3px 11px;border-radius:999px}
    .status .d{width:8px;height:8px;border-radius:50%;background:currentColor}
    .status.green{background:color-mix(in srgb,var(--causal-green) 13%,transparent);color:var(--causal-green)}
    .status.amber{background:color-mix(in srgb,var(--causal-amber) 15%,transparent);color:var(--causal-amber)}
    .status.red{background:color-mix(in srgb,var(--causal-red) 13%,transparent);color:var(--causal-red)}
    .status.unknown{background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent);color:var(--secondary-text-color,#51636c)}
    .gauge-wrap{position:relative;height:62px;margin:2px 0 6px;-webkit-user-select:none;user-select:none}
    .gauge{position:absolute;left:0;right:0;top:28px;height:12px;border-radius:6px;box-shadow:inset 0 1px 2px rgba(20,40,50,.18);background:color-mix(in srgb,var(--primary-text-color,#15262e) 8%,transparent)}
    .gchip{position:absolute;top:1px;transform:translateX(-50%);font-size:calc(var(--fs)*0.6);font-weight:700;white-space:nowrap;padding:1px 7px;border-radius:999px;background:var(--card-background-color,#fff);box-shadow:0 1px 3px rgba(20,40,50,.18);pointer-events:none;z-index:4;border:1px solid var(--divider-color,rgba(20,40,50,.1));transition:transform .18s cubic-bezier(.34,1.5,.64,1),box-shadow .18s}
    .gchip.o{color:var(--causal-green)} .gchip.c{color:var(--causal-red)}
    .gchip.flash{color:#fff}
    .gchip.o.flash{background:var(--causal-green);border-color:var(--causal-green)}
    .gchip.c.flash{background:var(--causal-red);border-color:var(--causal-red)}
    .gchip.live{transform:translateX(-50%) scale(1.22);font-weight:800;z-index:5}
    .gchip.o.live{box-shadow:0 3px 12px color-mix(in srgb,var(--causal-green) 45%,transparent)}
    .gchip.c.live{box-shadow:0 3px 12px color-mix(in srgb,var(--causal-red) 45%,transparent)}
    .grip{position:absolute;top:12px;width:28px;height:44px;margin-left:-14px;z-index:3;touch-action:none;background:transparent;border:0;box-shadow:none}
    .grip::before{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:7px;height:32px;border-radius:4px;border:1.5px solid #fff;box-shadow:0 1px 4px rgba(20,40,50,.4)}
    .grip.o::before{background:var(--causal-green)} .grip.c::before{background:var(--causal-red)}
    .grip.draggable{cursor:grab}
    .grip.draggable:active{cursor:grabbing}
    .grip.draggable:active::before{filter:brightness(1.12)}
    .grip.draggable:focus-visible::before{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
    .grip::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:2px;height:12px;border-radius:1px;background:rgba(255,255,255,.85);pointer-events:none}
    .grip[aria-disabled=true]{cursor:default}
    .grip[aria-disabled=true]::before{opacity:.72}
    .needle{position:absolute;top:16px;width:2px;height:24px;margin-left:-1px;background:var(--primary-text-color,#15262e);border-radius:2px;box-shadow:0 0 0 1px var(--card-background-color,#fff);z-index:5;pointer-events:none}
    .needle::after{content:"目前";position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:2px;font-size:calc(var(--fs)*0.52);font-weight:700;color:var(--card-background-color,#fff);background:var(--primary-text-color,#15262e);border-radius:3px;padding:0 4px;white-space:nowrap;line-height:1.6}
    .g-edge{position:absolute;top:45px;left:0;font-size:calc(var(--fs)*0.58);color:var(--secondary-text-color,#51636c)}
    .g-edge.max{left:auto;right:0}
    .la{background:color-mix(in srgb,var(--primary-color,#0a6ed1) 5%,transparent);border:1px solid color-mix(in srgb,var(--primary-color,#0a6ed1) 15%,transparent);border-left:3px solid var(--primary-color,#0a6ed1);border-radius:9px;padding:7px 11px}
    .la-top{display:flex;align-items:baseline;gap:8px;margin-bottom:5px}
    .la-lbl{font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c);font-weight:700}
    .la-time{margin-left:auto;font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c)}
    .la-cause{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:calc(var(--fs)*0.7)}
    .la-reason{display:flex;align-items:center;gap:5px}
    .la-sun{width:calc(var(--fs)*0.74);height:calc(var(--fs)*0.74);flex:0 0 calc(var(--fs)*0.74);color:var(--causal-amber)}
    .la-arw{color:var(--secondary-text-color,#7d93a6);font-weight:700}
    .la .pill{font-size:calc(var(--fs)*0.62);font-weight:700;padding:2.5px 9px;border-radius:999px}
    .la .pill.done{background:color-mix(in srgb,var(--causal-green) 14%,transparent);color:var(--causal-green)}
    details{margin-top:9px;border-top:1px solid var(--divider-color,rgba(20,40,50,.1));padding-top:7px}
    summary{cursor:pointer;font-size:calc(var(--fs)*0.66);color:var(--secondary-text-color,#51636c);list-style:none}
    summary::-webkit-details-marker{display:none}
    summary::before{content:"▸ ";color:var(--primary-color,#0a6ed1)}
    .more{font-size:calc(var(--fs)*0.62);color:var(--secondary-text-color,#51636c);line-height:1.6;margin-top:6px;white-space:pre-line}
    .more b{color:var(--primary-text-color,#15262e)}
    .empty{padding:8px 2px;color:var(--secondary-text-color,#51636c);font-size:calc(var(--fs)*0.7);line-height:1.6}
    .group-sec{background:color-mix(in srgb,var(--primary-text-color,#15262e) 3%,transparent);border:1px solid var(--divider-color,rgba(20,40,50,.12));border-radius:11px;padding:11px 13px;margin:0 0 10px}
    .grp-head{display:flex;align-items:center;gap:8px;margin-bottom:4px}
    .grp-name{font-size:calc(var(--fs)*0.64);font-weight:800;padding:2.5px 10px;border-radius:999px;background:color-mix(in srgb,var(--primary-color,#0a6ed1) 13%,transparent);color:var(--primary-color,#0a6ed1)}
    .grp-pills{margin-left:auto;display:flex;gap:6px}
  `;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = normalizeConfig({});
    this._hass = null;
    this._draft = { o: null, c: null };
    this._groupDrafts = {};       // per-group drafts for multi-group drag: { [gi]: { o, c } }
    this._dragging = null;        // { gi, which } while a drag is active, else null
    this._commitTimers = {};
    this._flashTimers = {};
    this._confirmAutoOff = false;
    this._autoPending = false;
    this._confirmTh = null;        // { which, value, original } threshold change pending confirm
    this._dragOriginal = null;     // committed value at drag start, for revert-on-cancel
    this.shadowRoot.addEventListener('click', (event) => this._onClick(event));
  }

  set hass(value) {
    this._hass = value;
    if (this._dragging) this._paintGauge(this._dragging.gi);
    else { this._reconcileDraft(); this._render(); }
  }
  get hass() { return this._hass; }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._render();
  }
  connectedCallback() { this._render(); }
  disconnectedCallback() {
    for (const timer of Object.values(this._commitTimers)) clearTimeout(timer);
    for (const timer of Object.values(this._flashTimers)) clearTimeout(timer);
  }

  static getConfigElement() { return document.createElement('uninus-greenhouse-shade-card-editor'); }
  static getStubConfig() {
    return {
      type: 'custom:uninus-greenhouse-shade-card',
      title: '外遮蔭',
      device_type: 'shade',
      cover: 'cover.wai_zhe_yin',
      light_sensor: 'sensor.si_qu_guang_zhao_du_ping_jun_zhi',
      automation: 'automation.outer_shade',
      threshold_open: 'input_number.outer_shade_open_th',
      threshold_close: 'input_number.outer_shade_close_th',
    };
  }
  static getGridOptions() { return GRID_OPTIONS; }

  // ---- state ----
  _state() { return resolveDeviceState(this._config.device_type, this._hass && this._hass.states, this._config); }
  _thresholds(state, draft) { const d = draft || this._draft; return { open: d.o ?? state.openTh, close: d.c ?? state.closeTh }; }
  _canWrite() {
    return Boolean(this._hass && typeof this._hass.callService === 'function' && this._hass.user && this._hass.user.is_admin === true);
  }
  _canDrag() { return this._config.draggable_thresholds && this._canWrite(); }
  _reconcileDraft() {
    const state = this._state();
    if (this._draft.o != null && state.openTh === this._draft.o) this._draft.o = null;
    if (this._draft.c != null && state.closeTh === this._draft.c) this._draft.c = null;
    const multi = effectiveGroups(this._config).length > 1 ? this._groupStates() : [];
    for (const key of Object.keys(this._groupDrafts)) {
      const d = this._groupDrafts[key];
      const gs = multi[Number(key)];
      if (!d || !gs) continue;
      if (d.o != null && gs.state.openTh === d.o) d.o = null;
      if (d.c != null && gs.state.closeTh === d.c) d.c = null;
    }
  }
  // Per-group draft object: single-group uses the flat _draft; multi-group indexes _groupDrafts.
  _draftFor(gi) {
    if (gi == null) return this._draft;
    return this._groupDrafts[gi] || (this._groupDrafts[gi] = { o: null, c: null });
  }
  // Resolve everything a paint/drag/commit needs for one gauge: its state, draft,
  // the DOM subtree to query within, the threshold entities to write, and the group
  // name. gi == null -> single-group (legacy), which behaves exactly as before.
  _groupCtx(gi) {
    if (gi == null) {
      return {
        gi: null, state: this._state(), draft: this._draft, root: this.shadowRoot,
        openEntity: this._config.threshold_open, closeEntity: this._config.threshold_close, groupName: '',
      };
    }
    const group = effectiveGroups(this._config)[gi] || {};
    const gs = this._groupStates()[gi] || {};
    return {
      gi, state: gs.state, draft: this._draftFor(gi),
      root: this.shadowRoot.querySelector(`.group-sec[data-group="${gi}"]`) || this.shadowRoot,
      openEntity: group.threshold_open, closeEntity: group.threshold_close, groupName: group.name || '',
    };
  }

  // Resolve the effective theme class. Explicit config.theme wins; otherwise
  // auto-detect HA's light/dark mode so the card matches the dashboard instead
  // of falling back to light-only colors (the old 'theme-auto' had no CSS rule).
  _resolveThemeClass(config) {
    if (config.theme === 'dark') return 'theme-dark';
    if (config.theme === 'light') return 'theme-light';
    return this._haDark() ? 'theme-dark' : 'theme-light';
  }

  // True when HA is currently dark: measure the luminance of a theme background
  // variable (inherited from HA, works with any HA theme incl. custom ones),
  // falling back to the system preference.
  _haDark() {
    try {
      const root = getComputedStyle(document.documentElement);
      let v = root.getPropertyValue('--card-background-color').trim()
        || getComputedStyle(this).getPropertyValue('--card-background-color').trim()
        || root.getPropertyValue('--primary-background-color').trim();
      if (!v) return window.matchMedia('(prefers-color-scheme: dark)').matches;
      let r, g, b;
      if (v[0] === '#') {
        if (v.length >= 7) { r = parseInt(v.slice(1, 3), 16); g = parseInt(v.slice(3, 5), 16); b = parseInt(v.slice(5, 7), 16); }
        else if (v.length >= 4) { r = parseInt(v[1] + v[1], 16); g = parseInt(v[2] + v[2], 16); b = parseInt(v[3] + v[3], 16); }
      } else {
        const m = v.match(/[\d.]+/g);
        if (m && m.length >= 3) { r = +m[0]; g = +m[1]; b = +m[2]; }
      }
      if (r == null || isNaN(r) || isNaN(g) || isNaN(b)) return window.matchMedia('(prefers-color-scheme: dark)').matches;
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
    } catch (e) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  }

  // ---- render ----
  _render() {
    if (!this.shadowRoot) return;
    const config = this._config;
    // Multi-group (control groups): render per-group sections. The single-group
    // path below is untouched, so legacy configs and single-zone cards render
    // exactly as before.
    if (effectiveGroups(config).length > 1) { this._renderMulti(config); return; }
    const state = this._state();
    const title = config.title || (state.hasCover ? '遮蔭' : '遮蔭因果卡');
    const canDrag = this._canDrag();
    const missing = state.covers.length === 0 && !config.light_sensor;
    const themeClass = this._resolveThemeClass(config);

    // Preserve the details drawer's open state across re-renders: a background
    // hass update rebuilds the shadow DOM and would otherwise snap it shut.
    const prevDetails = this.shadowRoot.querySelector('details');
    const detailsOpen = prevDetails ? prevDetails.open : false;

    let body;
    if (missing) {
      body = `<div class="empty">尚未設定來源 entity。請編輯卡片，選擇遮蔭 Cover 與決策光照 sensor。</div>`;
    } else {
      body = this._renderBody(state, canDrag);
    }

    this.shadowRoot.innerHTML = `<style>${this.constructor.styles}</style>
      <div class="causal-card ${themeClass}" part="card">
        <div class="hdr">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="3" rx="1"/><path d="M6 6.5v8.5h12V6.5"/><path d="M6 9.5h12M6 12.5h12"/><path d="M12 15v3.4"/><circle cx="12" cy="19.6" r="1.1"/></svg>
          <span class="title">${escapeHtml(title)}</span>
          <span class="pills">${this._renderPills(state)}</span>
        </div>
        ${body}
        ${this._confirmAutoOff ? this._renderAutoOffConfirm() : ''}
        ${this._confirmTh ? this._renderThresholdConfirm() : ''}
      </div>`;

    if (!missing) {
      this._attachInteractions();
      this._paintGauge();
    }
    if (detailsOpen) {
      const d = this.shadowRoot.querySelector('details');
      if (d) d.open = true;
    }
  }

  _renderPills(state) {
    let auto = '';
    if (state.hasAutomation) {
      const on = state.automationOn;
      const cls = on ? 'auto' : 'auto-off';
      const label = on ? '自動' : '自動停止';
      if (this._canWrite() && !this._autoPending) {
        auto = `<button type="button" class="hp ${cls}" data-action="toggle-automation" aria-pressed="${on}" title="${on ? '點擊關閉自動控制' : '點擊恢復自動控制'}">${label}</button>`;
      } else {
        auto = `<span class="hp ${cls}">${label}</span>`;
      }
    }
    const motion = state.moving ? '<span class="hp moving">移動中</span>' : '<span class="hp idle">待機</span>';
    return auto + motion;
  }

  _lightCaption(state) {
    const custom = (this._config.light_label || '').trim();
    const name = custom || (state.lightName || '').trim();
    return name ? `決策光照 · ${name}` : '決策光照';
  }

  _renderBody(state, canDrag) {
    const config = this._config;
    const covers = state.covers || [];
    const position = covers.length === 1
      ? this._renderSingleCover(covers[0], config)
      : this._renderCoverList(covers, config);
    const gauge = config.show_gauge ? this._renderGauge(state, canDrag) : '';
    const la = config.show_last_action ? this._renderLastAction(state) : '';
    const details = config.show_details ? this._renderDetails(state) : '';
    return `${position}${gauge}${la}${details}`;
  }

  // Single cover: the original big-glyph layout (N=1 keeps the pre-multi-cover look).
  _renderSingleCover(cover, config) {
    const pos = positionLabel(cover.coverage);
    const conf = config.show_confidence
      ? `<span class="conf ${cover.coverage == null ? 'unknown' : cover.confidence}">${confidenceLabel(cover.coverage == null ? 'unknown' : cover.confidence)}</span>`
      : '';
    return `
      <div class="pos">
        <div class="glyph ${pos.unknown ? 'unknown' : ''}"><div class="roller"></div><div class="stage"><div class="fabric" data-fabric style="height:${pos.unknown ? 0 : Math.max(0, Math.min(100, cover.coverage))}%"></div></div></div>
        <div class="pos-txt">
          <div class="big-row"><span class="big" data-big>${escapeHtml(pos.big)}</span>${conf}</div>
          <div class="sub" data-sub>${escapeHtml(pos.sub)}</div>
        </div>
      </div>`;
  }

  // Multiple covers: one row per cover; the shared light/thresholds render below.
  _renderCoverRows(covers, config) {
    return covers.map((c) => {
      const p = positionLabel(c.coverage);
      const conf = config.show_confidence
        ? `<span class="conf ${c.coverage == null ? 'unknown' : c.confidence}">${confidenceLabel(c.coverage == null ? 'unknown' : c.confidence)}</span>`
        : '';
      return `<div class="cov">
        <div class="glyph ${p.unknown ? 'unknown' : ''}"><div class="roller"></div><div class="stage"><div class="fabric" style="height:${p.unknown ? 0 : Math.max(0, Math.min(100, c.coverage))}%"></div></div></div>
        <div class="cov-txt"><div class="cov-name">${escapeHtml(c.name)}</div><div class="cov-pos"><b>${escapeHtml(p.big)}</b> · ${escapeHtml(p.sub)}</div></div>
        ${conf}
      </div>`;
    }).join('');
  }

  _renderCoverList(covers, config) {
    return `<div class="sec-lbl">遮蔭狀態（${covers.length}）</div><div class="covers">${this._renderCoverRows(covers, config)}</div>`;
  }

  _renderGauge(state, canDrag) {
    const config = this._config;
    const dis = canDrag ? '' : 'aria-disabled="true"';
    const cls = canDrag ? 'draggable' : '';
    const maxLabel = config.scale_max >= 1000 ? `${Math.round(config.scale_max / 1000)}k` : String(config.scale_max);
    return `
      <div class="g-head">
        <span class="g-cap">${escapeHtml(this._lightCaption(state))}</span>
        <span class="g-val" data-gval>—</span>
        <span class="status unknown" data-status><i class="d"></i><span class="status-txt" data-status-txt>載入中</span></span>
      </div>
      <div class="gauge-wrap">
        <div class="gauge" data-gauge></div>
        <span class="gchip o" data-chip-o>—</span>
        <span class="gchip c" data-chip-c>—</span>
        <div class="grip o ${cls}" data-grip="o" role="slider" tabindex="${canDrag ? 0 : -1}" aria-label="開啟門檻 ${escapeHtml(config.unit)}" aria-valuemin="0" aria-valuemax="${config.scale_max}" ${dis}></div>
        <div class="grip c ${cls}" data-grip="c" role="slider" tabindex="${canDrag ? 0 : -1}" aria-label="關閉門檻 ${escapeHtml(config.unit)}" aria-valuemin="0" aria-valuemax="${config.scale_max}" ${dis}></div>
        <div class="needle" data-needle></div>
        <span class="g-edge">0</span>
        <span class="g-edge max">${escapeHtml(maxLabel)}</span>
      </div>`;
  }

  _renderLastAction(state) {
    const chain = resolveCausalChain(state);
    const time = [chain.time, chain.ago].filter(Boolean).join(' · ');
    return `
      <div class="la">
        <div class="la-top"><span class="la-lbl">最後動作 · 光照決策</span><span class="la-time">${escapeHtml(time)}</span></div>
        <div class="la-cause">
          <span class="la-reason">${SUN_SVG}${escapeHtml(chain.reason)}</span>
          <span class="la-arw">→</span>
          <span class="pill done">● ${escapeHtml(chain.result)}</span>
        </div>
      </div>`;
  }

  _renderDetails(state) {
    const config = this._config;
    const fallback = '決策光照低於開啟門檻持續 → 開；高於關閉門檻持續 → 關（遲滯區內維持）。';
    const rules = renderRulesTemplate((config.rules_text || '').trim() || fallback, this._hass?.states);
    const size = config.rules_font_size > 0 ? ` style="font-size:${config.rules_font_size}px"` : '';
    return `
      <details><summary>規則</summary><div class="more"${size}>${escapeHtml(rules)}</div></details>`;
  }

  // ---- multi-group (control groups) ----
  // Each group is a complete control loop (light + thresholds + automation + its
  // covers), rendered as a stacked section. The single-group path is untouched, so
  // legacy configs render exactly as before. Each group's gauge is draggable: a drag
  // writes to that group's own threshold_open/close entities (group override or global).
  _groupStates() {
    const groups = effectiveGroups(this._config);
    const states = this._hass && this._hass.states;
    return groups.map((group) => ({ group, state: resolveDeviceState(this._config.device_type, states, group) }));
  }

  _renderMulti(config) {
    if (!this.shadowRoot) return;
    const themeClass = this._resolveThemeClass(config);
    const gss = this._groupStates();
    const title = config.title || '遮蔭';
    const totalCovers = gss.reduce((n, g) => n + g.state.covers.length, 0);
    const prevDetails = this.shadowRoot.querySelector('details');
    const detailsOpen = prevDetails ? prevDetails.open : false;
    const sections = gss.map((gs, i) => this._renderGroupSection(i, gs, config)).join('');
    const details = config.show_details ? this._renderDetails(gss[0].state) : '';
    this.shadowRoot.innerHTML = `<style>${this.constructor.styles}</style>
      <div class="causal-card ${themeClass}" part="card">
        <div class="hdr">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="3" rx="1"/><path d="M6 6.5v8.5h12V6.5"/><path d="M6 9.5h12M6 12.5h12"/><path d="M12 15v3.4"/><circle cx="12" cy="19.6" r="1.1"/></svg>
          <span class="title">${escapeHtml(title)}</span>
          <span class="pills"><span class="hp idle">${gss.length} 光源 · ${totalCovers} 遮蔭</span></span>
        </div>
        ${sections}
        ${details}
        ${this._confirmAutoOff ? this._renderAutoOffConfirm() : ''}
        ${this._confirmTh ? this._renderThresholdConfirm() : ''}
      </div>`;
    if (detailsOpen) { const d = this.shadowRoot.querySelector('details'); if (d) d.open = true; }
    this._attachInteractions();
    gss.forEach((gs, i) => this._paintGauge(i));
  }

  _renderGroupSection(i, gs, config) {
    const { group, state } = gs;
    const first = i === 0;
    let auto = '';
    if (state.hasAutomation) {
      const on = state.automationOn;
      if (this._canWrite() && !this._autoPending) {
        auto = `<button type="button" class="hp ${on ? 'auto' : 'auto-off'}" data-action="toggle-automation" data-group="${i}" aria-pressed="${on}" title="${on ? '點擊關閉自動控制' : '點擊恢復自動控制'}">${on ? '自動' : '自動停止'}</button>`;
      } else {
        auto = `<span class="hp ${on ? 'auto' : 'auto-off'}">${on ? '自動' : '自動停止'}</span>`;
      }
    }
    const motion = state.moving ? '<span class="hp moving">移動中</span>' : '<span class="hp idle">待機</span>';
    const head = `<div class="grp-head">
        ${group.name ? `<span class="grp-name">${escapeHtml(group.name)}</span>` : ''}
        <span class="grp-pills">${auto}${motion}</span>
      </div>`;
    const gauge = config.show_gauge ? this._renderGroupGauge(i, state, config, group) : '';
    const covers = state.covers.length ? `<div class="covers">${this._renderCoverRows(state.covers, config)}</div>` : '';
    const causal = config.show_last_action ? this._renderLastAction(state) : '';
    return `<div class="group-sec${first ? ' first' : ''}" data-group="${i}">
        ${head}${gauge}${covers}${causal}
      </div>`;
  }

  // Gauge for one group. Renders the same structure as the single-group gauge
  // (data hooks + draggable grips) so the shared drag logic and _paintGauge(gi)
  // drive it; positions/values are painted right after render in _renderMulti.
  _renderGroupGauge(gi, state, config, group) {
    const canDrag = this._canDrag();
    const dis = canDrag ? '' : 'aria-disabled="true"';
    const cls = canDrag ? 'draggable' : '';
    const scaleMax = config.scale_max || 24000;
    const maxLabel = scaleMax >= 1000 ? `${Math.round(scaleMax / 1000)}k` : String(scaleMax);
    const label = ((group && group.light_label) || '').trim();
    const name = label || (state.lightName || '').trim();
    const caption = name ? `決策光照 · ${name}` : '決策光照';
    return `
      <div class="g-head">
        <span class="g-cap">${escapeHtml(caption)}</span>
        <span class="g-val" data-gval>—</span>
        <span class="status unknown" data-status><i class="d"></i><span class="status-txt" data-status-txt>載入中</span></span>
      </div>
      <div class="gauge-wrap">
        <div class="gauge" data-gauge></div>
        <span class="gchip o" data-chip-o>—</span>
        <span class="gchip c" data-chip-c>—</span>
        <div class="grip o ${cls}" data-grip="o" data-group-index="${gi}" role="slider" tabindex="${canDrag ? 0 : -1}" aria-label="開啟門檻 ${escapeHtml(config.unit)}" aria-valuemin="0" aria-valuemax="${scaleMax}" ${dis}></div>
        <div class="grip c ${cls}" data-grip="c" data-group-index="${gi}" role="slider" tabindex="${canDrag ? 0 : -1}" aria-label="關閉門檻 ${escapeHtml(config.unit)}" aria-valuemin="0" aria-valuemax="${scaleMax}" ${dis}></div>
        <div class="needle" data-needle></div>
        <span class="g-edge">0</span>
        <span class="g-edge max">${escapeHtml(maxLabel)}</span>
      </div>`;
  }

  // ---- targeted gauge paint (used during drag; never rebuilds grip DOM) ----
  _paintGauge(gi = null) {
    const ctx = this._groupCtx(gi);
    const root = ctx.root;
    if (!root || !root.querySelector('[data-gauge]')) return;
    const config = this._config;
    const state = ctx.state;
    const { open, close } = this._thresholds(state, ctx.draft);
    const scaleMax = config.scale_max || 24000;
    const pct = (value) => (Number.isFinite(value) ? Math.max(0, Math.min(100, (value / scaleMax) * 100)) : 0);
    const po = pct(open), pc = pct(close), pn = pct(state.lux);
    const zone = zoneFor(state.lux, open, close);

    const gauge = root.querySelector('[data-gauge]');
    // Dark mode "current zone lit, others recede": the zone the reading sits in keeps
    // full presence; the other two drop back so a wide red band doesn't cry wolf while
    // the reading is calm. Light mode keeps its flat, evenly-visible bands.
    const dz = this._resolveThemeClass(config) === 'theme-dark';
    let zg, za, zr;
    if (dz) {
      if (zone === 'unknown') { zg = za = zr = 55; }
      else { const base = 40, lit = 88; zg = zone === 'green' ? lit : base; za = zone === 'amber' ? lit : base; zr = zone === 'red' ? lit : base; }
    } else { zg = 72; za = 78; zr = 72; }
    gauge.style.background = `linear-gradient(90deg,
      color-mix(in srgb, var(--causal-green) ${zg}%, transparent) 0%,
      color-mix(in srgb, var(--causal-green) ${zg}%, transparent) ${po}%,
      color-mix(in srgb, var(--causal-amber) ${za}%, transparent) ${po}%,
      color-mix(in srgb, var(--causal-amber) ${za}%, transparent) ${pc}%,
      color-mix(in srgb, var(--causal-red) ${zr}%, transparent) ${pc}%,
      color-mix(in srgb, var(--causal-red) ${zr}%, transparent) 100%)`;

    const needle = root.querySelector('[data-needle]');
    if (needle) needle.style.left = `${pn}%`;

    const gripO = root.querySelector('[data-grip="o"]');
    const gripC = root.querySelector('[data-grip="c"]');
    if (gripO) { gripO.style.left = `${po}%`; if (Number.isFinite(open)) gripO.setAttribute('aria-valuenow', String(open)); }
    if (gripC) { gripC.style.left = `${pc}%`; if (Number.isFinite(close)) gripC.setAttribute('aria-valuenow', String(close)); }

    const chipO = root.querySelector('[data-chip-o]');
    const chipC = root.querySelector('[data-chip-c]');
    if (chipO) { chipO.style.left = `${po}%`; if (!chipO.classList.contains('flash')) chipO.textContent = `${formatLux(open)} 開啟`; }
    if (chipC) { chipC.style.left = `${pc}%`; if (!chipC.classList.contains('flash')) chipC.textContent = `${formatLux(close)} 關閉`; }

    const status = root.querySelector('[data-status]');
    const statusTxt = root.querySelector('[data-status-txt]');
    if (status) status.className = `status ${zone}`;
    if (statusTxt) statusTxt.textContent = STATUS_TEXT[zone];

    const gval = root.querySelector('[data-gval]');
    if (gval) { gval.innerHTML = `${formatLux(state.lux)}<small>${escapeHtml(config.unit)}</small>`; gval.style.color = ZONE_COLOR[zone]; }
  }

  // ---- threshold drag (pointer + keyboard) ----
  _attachInteractions() {
    const root = this.shadowRoot;
    root.querySelectorAll('[data-grip]').forEach((grip) => {
      const which = grip.dataset.grip;
      const raw = grip.dataset.groupIndex;
      const gi = raw != null && raw !== '' ? Number(raw) : null;
      grip.addEventListener('pointerdown', (event) => this._onPointerDown(event, grip, which, gi));
      grip.addEventListener('pointermove', (event) => this._onPointerMove(event, which, gi));
      grip.addEventListener('pointerup', (event) => this._onPointerUp(event, grip, which, gi));
      grip.addEventListener('pointercancel', (event) => this._onPointerUp(event, grip, which, gi));
      grip.addEventListener('keydown', (event) => this._onKeydown(event, grip, which, gi));
    });
  }

  _valueFromPointer(event, which, gi = null) {
    const ctx = this._groupCtx(gi);
    const gauge = ctx.root.querySelector('[data-gauge]');
    if (!gauge) return null;
    const rect = gauge.getBoundingClientRect();
    if (!rect.width) return null;
    const ratio = (event.clientX - rect.left) / rect.width;
    const raw = ratio * (this._config.scale_max || 24000);
    return this._clampThreshold(which, Math.round(raw / STEP) * STEP, gi);
  }

  _clampThreshold(which, value, gi = null) {
    const ctx = this._groupCtx(gi);
    const scaleMax = this._config.scale_max || 24000;
    const { open, close } = this._thresholds(ctx.state, ctx.draft);
    let next = Math.max(0, Math.min(scaleMax, value));
    if (which === 'o') {
      const cap = Number.isFinite(close) ? close - MIN_GAP : scaleMax;
      next = Math.min(next, cap);
    } else {
      const floor = Number.isFinite(open) ? open + MIN_GAP : 0;
      next = Math.max(next, floor);
    }
    return Math.max(0, Math.min(scaleMax, next));
  }

  _onPointerDown(event, grip, which, gi = null) {
    if (!this._canDrag()) return;
    event.preventDefault();
    this._dragging = { gi, which };
    const ctx = this._groupCtx(gi);
    this._dragOriginal = which === 'o' ? ctx.state.openTh : ctx.state.closeTh;
    try { grip.setPointerCapture(event.pointerId); } catch (_) { /* synthetic */ }
    const value = this._valueFromPointer(event, which, gi);
    if (value != null) { ctx.draft[which] = value; this._paintGauge(gi); }
    const chip = ctx.root.querySelector(which === 'o' ? '[data-chip-o]' : '[data-chip-c]');
    if (chip) chip.classList.add('live');
  }

  _onPointerMove(event, which, gi = null) {
    if (!this._dragging || this._dragging.which !== which || this._dragging.gi !== gi) return;
    const value = this._valueFromPointer(event, which, gi);
    if (value != null) { this._groupCtx(gi).draft[which] = value; this._paintGauge(gi); }
  }

  _onPointerUp(event, grip, which, gi = null) {
    if (!this._dragging || this._dragging.which !== which || this._dragging.gi !== gi) return;
    this._dragging = null;
    try { grip.releasePointerCapture(event.pointerId); } catch (_) { /* synthetic */ }
    const chip = this._groupCtx(gi).root.querySelector(which === 'o' ? '[data-chip-o]' : '[data-chip-c]');
    if (chip) chip.classList.remove('live');
    const value = this._groupCtx(gi).draft[which];
    const original = this._dragOriginal;
    this._dragOriginal = null;
    // No real change -> nothing to confirm or write
    if (value == null || value === original) { this._groupCtx(gi).draft[which] = null; this._paintGauge(gi); return; }
    // Ask for confirmation before writing, so a mis-drag can't change the threshold
    this._confirmTh = { which, value, original, gi };
    this._render();
  }

  _onKeydown(event, grip, which, gi = null) {
    if (!this._canDrag()) return;
    let delta = 0;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') delta = STEP;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') delta = -STEP;
    else if (event.key === 'PageUp') delta = STEP * 4;
    else if (event.key === 'PageDown') delta = -STEP * 4;
    else return;
    event.preventDefault();
    const ctx = this._groupCtx(gi);
    const { open, close } = this._thresholds(ctx.state, ctx.draft);
    const current = which === 'o' ? open : close;
    if (!Number.isFinite(current)) return;
    const value = this._clampThreshold(which, current + delta, gi);
    ctx.draft[which] = value;
    this._paintGauge(gi);
    this._commitThreshold(which, gi);
    this._flashChip(which, gi);
  }

  _commitThreshold(which, gi = null) {
    const key = gi == null ? which : `${gi}:${which}`;
    clearTimeout(this._commitTimers[key]);
    this._commitTimers[key] = setTimeout(() => {
      const value = this._groupCtx(gi).draft[which];
      if (value == null) return;
      this._writeThreshold(which, value, gi);
    }, 350);
  }

  _writeThreshold(which, value, gi = null) {
    const ctx = this._groupCtx(gi);
    const entityId = which === 'o' ? ctx.openEntity : ctx.closeEntity;
    if (!entityId || !this._hass || typeof this._hass.callService !== 'function') return;
    Promise.resolve(this._hass.callService('input_number', 'set_value', { entity_id: entityId, value }))
      .catch((error) => {
        ctx.draft[which] = null;
        this._paintGauge(gi);
        this.dispatchEvent(new CustomEvent('hass-notification', {
          detail: { message: `門檻寫入失敗：${error && error.message ? error.message : error}` },
          bubbles: true, composed: true,
        }));
      });
  }

  _flashChip(which, gi = null) {
    const ctx = this._groupCtx(gi);
    const chip = ctx.root.querySelector(which === 'o' ? '[data-chip-o]' : '[data-chip-c]');
    if (!chip) return;
    chip.classList.add('flash');
    chip.textContent = '✓ 已寫入';
    const key = gi == null ? which : `${gi}:${which}`;
    clearTimeout(this._flashTimers[key]);
    this._flashTimers[key] = setTimeout(() => { chip.classList.remove('flash'); this._paintGauge(gi); }, 1200);
  }

  // ---- threshold change confirmation (after a mouse drag) ----
  _commitThresholdConfirm() {
    if (!this._confirmTh) return;
    const { which, value, gi } = this._confirmTh;
    this._confirmTh = null;
    this._render();
    this._writeThreshold(which, value, gi);
    this._flashChip(which, gi);
  }
  _dismissThresholdConfirm() {
    if (!this._confirmTh) return;
    const { which, gi } = this._confirmTh;
    this._confirmTh = null;
    this._groupCtx(gi).draft[which] = null;   // revert to the committed value
    this._render();
  }
  _renderThresholdConfirm() {
    const { which, value, original, gi } = this._confirmTh;
    const label = which === 'o' ? '開啟門檻' : '關閉門檻';
    const unit = escapeHtml(this._config.unit);
    let scope = '';
    if (gi != null) {
      const groupName = ((effectiveGroups(this._config)[gi] || {}).name || '').trim();
      if (groupName) scope = `<div class="scope">⚠ ${escapeHtml(groupName)}</div>`;
    } else {
      const n = (this._state().covers || []).length;
      scope = n > 1 ? `<div class="scope">⚠ 套用全部 ${n} 個遮蔭（共用門檻）</div>` : '';
    }
    return `<div class="auto-confirm-overlay">
      <div class="auto-confirm-backdrop" data-action="cancel-th"></div>
      <div class="auto-confirm-dialog" role="dialog" aria-modal="true" aria-label="變更門檻確認">
        <h3>變更門檻？</h3>
        <p>確定將【${label}】從 ${formatLux(original)} 調整為 ${formatLux(value)} ${unit}？</p>
        ${scope}
        <div class="auto-confirm-actions">
          <button type="button" class="confirm-th" data-action="confirm-th">確認變更</button>
          <button type="button" data-action="cancel-th">取消</button>
        </div>
      </div>
    </div>`;
  }

  // ---- automation toggle (header 自動 pill; per-group in multi-group mode) ----
  _onClick(event) {
    const el = event.target.closest?.('[data-action]');
    const action = el?.dataset.action;
    if (!action) return;
    if (action === 'toggle-automation') {
      const g = el.dataset.group;
      this._onToggleAutomation(g != null && g !== '' ? Number(g) : undefined);
    }
    else if (action === 'confirm-auto-off') this._commitAutomation(false, this._confirmAutoOff ? this._confirmAutoOff.group : undefined);
    else if (action === 'cancel-auto-off') this._dismissAutoOff();
    else if (action === 'confirm-th') this._commitThresholdConfirm();
    else if (action === 'cancel-th') this._dismissThresholdConfirm();
  }
  _onToggleAutomation(groupIndex) {
    if (this._autoPending) return;
    const state = groupIndex == null ? this._state() : (this._groupStates()[groupIndex] || {}).state;
    if (!state) return;
    if (state.automationOn) { this._confirmAutoOff = { group: groupIndex }; this._render(); }
    else this._commitAutomation(true, groupIndex);
  }
  _dismissAutoOff() { this._confirmAutoOff = false; this._render(); }
  async _commitAutomation(turnOn, groupIndex) {
    this._confirmAutoOff = false;
    const entityId = groupIndex == null ? this._config.automation : (effectiveGroups(this._config)[groupIndex] || {}).automation;
    if (!entityId || !this._canWrite()) { this._render(); return; }
    this._autoPending = true;
    this._render();
    try {
      const domain = entityDomain(entityId) || 'automation';
      await this._hass.callService(domain, turnOn ? 'turn_on' : 'turn_off', { entity_id: entityId });
    } catch (error) {
      this.dispatchEvent(new CustomEvent('hass-notification', {
        detail: { message: `自動化${turnOn ? '啟用' : '停用'}失敗：${error && error.message ? error.message : error}` },
        bubbles: true, composed: true,
      }));
    } finally {
      this._autoPending = false;
      this._render();
    }
  }
  _renderAutoOffConfirm() {
    const g = this._confirmAutoOff ? this._confirmAutoOff.group : undefined;
    const groupName = g != null ? ((effectiveGroups(this._config)[g] || {}).name || '') : '';
    const scope = groupName ? `<div class="scope">⚠ ${escapeHtml(groupName)}</div>` : '';
    return `<div class="auto-confirm-overlay">
      <div class="auto-confirm-backdrop" data-action="cancel-auto-off"></div>
      <div class="auto-confirm-dialog" role="dialog" aria-modal="true" aria-label="關閉自動控制確認">
        <h3>關閉自動控制？</h3>
        <p>${groupName ? `${escapeHtml(groupName)}遮蔭` : '遮蔭'}將改為手動調整，不再依光照自動開關。</p>
        ${scope}
        <div class="auto-confirm-actions">
          <button type="button" class="confirm-off" data-action="confirm-auto-off">確認關閉</button>
          <button type="button" data-action="cancel-auto-off">取消</button>
        </div>
      </div>
    </div>`;
  }
}