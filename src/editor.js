import { DEVICE_TYPES, THEME_OPTIONS, applyEditorChange, configForSave, normalizeConfig } from './model.js';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const DEVICE_LABELS = { shade: '遮蔭（shade）' };

export class UninusGreenhouseShadeCardEditor extends HTMLElement {

  static styles = `
    :host{display:block;color:var(--primary-text-color,#15262e);font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
    .editor{display:grid;gap:14px;padding:4px}
    .section{display:grid;gap:11px;padding:14px;border:1px solid var(--divider-color,#ddd);border-radius:14px;background:var(--card-background-color,#fff)}
    h3{margin:0;font-size:15px}
    .hint{margin:0;font-size:11px;color:var(--secondary-text-color,#51636c);line-height:1.5}
    .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .field{display:grid;gap:5px;min-width:0}
    .field.full{grid-column:1/-1}
    label{font-size:11px;color:var(--secondary-text-color,#51636c)}
    input,select{width:100%;min-width:0;height:40px;box-sizing:border-box;padding:0 10px;border:1px solid var(--divider-color,#bbb);border-radius:9px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);font:inherit}
    textarea{width:100%;min-width:0;box-sizing:border-box;padding:8px 10px;border:1px solid var(--divider-color,#bbb);border-radius:9px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#15262e);font:inherit;line-height:1.5;resize:vertical;min-height:56px}
    ha-entity-picker{display:block;min-width:0}
    .switch{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px}
    .switch input{width:18px;height:18px}
    .cov-list{display:grid;gap:8px}
    .cov-row{display:flex;gap:8px;align-items:center}
    .cov-row ha-entity-picker,.cov-row input{flex:1;min-width:0}
    .icon-btn{flex:0 0 auto;width:34px;height:34px;border-radius:8px;border:1px solid var(--divider-color,#bbb);background:var(--card-background-color,#fff);color:var(--secondary-text-color,#51636c);cursor:pointer;font-size:15px;line-height:1}
    .icon-btn:hover{border-color:var(--error-color,#d33);color:var(--error-color,#d33)}
    .add-btn{justify-self:start;margin-top:2px;padding:7px 13px;border-radius:9px;border:1px dashed var(--divider-color,#bbb);background:transparent;color:var(--primary-color,#03a9f4);cursor:pointer;font:inherit;font-size:12px;font-weight:700}
    .add-btn:hover{border-style:solid;border-color:var(--primary-color,#03a9f4)}
    .grp-list{display:grid;gap:10px}
    .grp-box{display:grid;gap:8px;padding:10px;border:1px solid var(--divider-color,#ddd);border-radius:10px;background:var(--secondary-background-color,#f7f9fa)}
    .grp-box-head{display:flex;gap:8px;align-items:center}
    .grp-box-head input{flex:1;min-width:0}
    .grp-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}
    @media(max-width:560px){.grid{grid-template-columns:1fr}.field.full{grid-column:auto}}
  `;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = normalizeConfig({});
    this._hass = null;
    this._boundChange = (event) => this._handleChange(event);
    this._boundClick = (event) => this._handleClick(event);
    this.shadowRoot.addEventListener('change', this._boundChange);
    this.shadowRoot.addEventListener('value-changed', this._boundChange);
    this.shadowRoot.addEventListener('click', this._boundClick);
  }

  set hass(value) {
    const first = !this._hass;
    this._hass = value;
    if (first) this._render();
    else this.shadowRoot?.querySelectorAll('ha-entity-picker').forEach((picker) => { picker.hass = value; });
  }
  get hass() { return this._hass; }

  setConfig(config) { this._config = normalizeConfig(config); this._render(); }
  connectedCallback() { this._render(); }

  _emit(next) {
    this._config = normalizeConfig(next);
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: configForSave(this._config) }, bubbles: true, composed: true }));
    this._render();
  }

  _handleChange(event) {
    // Group cover row (multi-group): .cov-row[data-group-index][data-cover-index]
    const grpRow = event.target.closest?.('.cov-row[data-group-index]');
    if (grpRow) {
      if (event.target.localName === 'ha-entity-picker' && event.type !== 'value-changed') return;
      const gi = Number(grpRow.dataset.groupIndex);
      const groups = [...(this._config.groups || [])];
      const g = { ...(groups[gi] || {}) };
      const covers = [...(g.covers || [])];
      covers[Number(grpRow.dataset.coverIndex)] = event.detail?.value ?? event.target.value ?? '';
      g.covers = covers;
      groups[gi] = g;
      this._emit({ ...this._config, groups });
      return;
    }
    // Group field (name / per-group override picker): [data-group-field][data-group-index]
    const grpField = event.target.closest?.('[data-group-field]');
    if (grpField) {
      if (grpField.localName === 'ha-entity-picker' && event.type !== 'value-changed') return;
      const gi = Number(grpField.dataset.groupIndex);
      const groups = [...(this._config.groups || [])];
      const g = { ...(groups[gi] || {}) };
      g[grpField.dataset.groupField] = event.detail?.value ?? grpField.value ?? '';
      groups[gi] = g;
      this._emit({ ...this._config, groups });
      return;
    }
    // cover-list row picker -> write covers[index] (single-group mode)
    const row = event.target.closest?.('.cov-row[data-cover-index]');
    if (row) {
      if (event.target.localName === 'ha-entity-picker' && event.type !== 'value-changed') return;
      const covers = [...(this._config.covers || [])];
      covers[Number(row.dataset.coverIndex)] = event.detail?.value ?? event.target.value ?? '';
      this._emit({ ...this._config, covers });
      return;
    }
    const element = event.target.closest?.('[data-property]') || event.target;
    if (!element?.dataset?.property) return;
    // HA pickers emit native search-blur changes before the value is ready.
    if (element.localName === 'ha-entity-picker' && event.type !== 'value-changed') return;
    const valueType = element.dataset.valueType;
    let value = event.detail?.value ?? (valueType === 'boolean' ? element.checked : element.value ?? '');
    if (element.dataset.number === 'true') value = Number(value);
    this._emit(applyEditorChange(this._config, { property: element.dataset.property, value }));
  }

  _handleClick(event) {
    const btn = event.target.closest?.('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const groups = [...(this._config.groups || [])];
    if (action === 'add-group') {
      if (groups.length === 0) {
        // Convert from single-group: seed the first group with the current covers.
        this._emit({ ...this._config, groups: [{ name: '', covers: [...(this._config.covers || [])] }], covers: [] });
      } else {
        groups.push({ name: '', covers: [] });
        this._emit({ ...this._config, groups });
      }
    } else if (action === 'remove-group') {
      groups.splice(Number(btn.dataset.groupIndex), 1);
      this._emit({ ...this._config, groups });
    } else if (action === 'add-group-cover') {
      const gi = Number(btn.dataset.groupIndex);
      const g = { ...(groups[gi] || {}) };
      g.covers = [...(g.covers || []), ''];
      groups[gi] = g;
      this._emit({ ...this._config, groups });
    } else if (action === 'remove-group-cover') {
      const gi = Number(btn.dataset.groupIndex);
      const g = { ...(groups[gi] || {}) };
      const covers = [...(g.covers || [])];
      covers.splice(Number(btn.dataset.coverIndex), 1);
      g.covers = covers;
      groups[gi] = g;
      this._emit({ ...this._config, groups });
    } else if (action === 'use-single-group') {
      // Collapse: union all group covers back into the flat list, drop groups.
      const covers = [];
      for (const g of groups) for (const c of (g.covers || [])) if (c && !covers.includes(c)) covers.push(c);
      this._emit({ ...this._config, covers, groups: [] });
    } else if (action === 'add-cover') {
      const covers = [...(this._config.covers || [])];
      covers.push('');
      this._emit({ ...this._config, covers });
    } else if (action === 'remove-cover') {
      const covers = [...(this._config.covers || [])];
      covers.splice(Number(btn.dataset.coverIndex), 1);
      this._emit({ ...this._config, covers });
    }
  }

  _text(property, label, value, full = false) {
    return `<div class="field ${full ? 'full' : ''}"><label>${escapeHtml(label)}</label><input data-property="${property}" value="${escapeHtml(value)}"></div>`;
  }

  _textarea(property, label, value, placeholder = '') {
    return `<div class="field full"><label>${escapeHtml(label)}</label><textarea data-property="${property}" rows="3" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea></div>`;
  }

  _entity(property, label, value, domains = []) {
    const domainData = escapeHtml(domains.join(','));
    const allowCustom = domains.length ? '' : 'allow-custom-entity';
    if (!customElements.get('ha-entity-picker')) {
      return `<div class="field"><label>${escapeHtml(label)}</label><input data-property="${property}" value="${escapeHtml(value)}" placeholder="domain.entity"></div>`;
    }
    return `<div class="field"><ha-entity-picker data-property="${property}" data-value="${escapeHtml(value)}" data-label="${escapeHtml(label)}" data-domains="${domainData}" ${allowCustom} show-entity-id></ha-entity-picker></div>`;
  }

  // Multi-cover editor: one entity-picker row per cover + add/remove. Covers share
  // the light sensor / thresholds / automation configured below this section.
  _coverField(covers) {
    const list = covers || [];
    const rows = list.map((entity, i) => `
      <div class="cov-row" data-cover-index="${i}">
        ${this._coverPicker(entity)}
        <button type="button" class="icon-btn" data-action="remove-cover" data-cover-index="${i}" title="移除這個遮蔭" aria-label="移除這個遮蔭">✕</button>
      </div>`).join('');
    return `<div class="field full">
      <label>遮蔭 Cover（可多選 — 共用下方光照／門檻／自動化）</label>
      <div class="cov-list">${rows || '<p class="hint">尚未選擇遮蔭 Cover，點下方按鈕新增。</p>'}</div>
      <button type="button" class="add-btn" data-action="add-cover">＋ 新增遮蔭</button>
    </div>`;
  }

  _coverPicker(entity) {
    if (!customElements.get('ha-entity-picker')) {
      return `<input value="${escapeHtml(entity)}" placeholder="cover.entity">`;
    }
    return `<ha-entity-picker data-value="${escapeHtml(entity)}" data-label="遮蔭 Cover" data-domains="cover" show-entity-id></ha-entity-picker>`;
  }

  // ---- control groups (multi-group mode) ----
  // Groups are an advanced option: with none configured the editor stays in the
  // single-group layout above. The first "新增群組" converts the flat covers into
  // group 1 so nothing is lost; the global 資料來源 fields become inherited defaults.
  _groupField(groups) {
    const list = groups || [];
    if (list.length === 0) {
      return `<div class="field full">
        <p class="hint">目前為單一群組模式：使用上方「遮蔭 Cover」＋全域資料來源。新增群組切換到多群組模式（每組可獨立光源／門檻／自動化）。</p>
        <button type="button" class="add-btn" data-action="add-group">＋ 新增群組（切換多群組）</button>
      </div>`;
    }
    const boxes = list.map((g, gi) => this._groupBox(g, gi)).join('');
    return `<div class="field full">
      <p class="hint">多群組模式：每組獨立決策（光源／門檻／自動化／遮蔭）。空白欄位繼承上方「全域默認」。</p>
      <div class="grp-list">${boxes}</div>
      <div class="grp-actions">
        <button type="button" class="add-btn" data-action="add-group">＋ 新增群組</button>
        <button type="button" class="add-btn" data-action="use-single-group">回到單一群組</button>
      </div>
    </div>`;
  }

  _groupBox(g, gi) {
    const covers = g.covers || [];
    const rows = covers.map((entity, ci) => `
      <div class="cov-row" data-group-index="${gi}" data-cover-index="${ci}">
        ${this._coverPicker(entity)}
        <button type="button" class="icon-btn" data-action="remove-group-cover" data-group-index="${gi}" data-cover-index="${ci}" title="移除這個遮蔭" aria-label="移除這個遮蔭">✕</button>
      </div>`).join('');
    return `<div class="grp-box" data-group-index="${gi}">
      <div class="grp-box-head">
        <input data-group-field="name" data-group-index="${gi}" value="${escapeHtml(g.name || '')}" placeholder="群組名稱（例：北區）" aria-label="群組名稱">
        <button type="button" class="icon-btn" data-action="remove-group" data-group-index="${gi}" title="移除這個群組" aria-label="移除這個群組">✕</button>
      </div>
      <label>遮蔭 Cover（一起動作）</label>
      <div class="cov-list">${rows || '<p class="hint">尚未選擇遮蔭 Cover。</p>'}</div>
      <button type="button" class="add-btn" data-action="add-group-cover" data-group-index="${gi}">＋ 新增遮蔭</button>
      <div class="field"><label>光照名稱（預設用 sensor 名稱）</label><input data-group-field="light_label" data-group-index="${gi}" value="${escapeHtml(g.light_label || '')}" placeholder="空白＝用 sensor 名稱"></div>
      <div class="grid">
        ${this._groupEntity(gi, 'light_sensor', '決策光照 · 空白＝繼承全域', g.light_sensor, ['sensor'])}
        ${this._groupEntity(gi, 'threshold_open', '開啟門檻 · 空白＝繼承全域', g.threshold_open, ['input_number'])}
        ${this._groupEntity(gi, 'threshold_close', '關閉門檻 · 空白＝繼承全域', g.threshold_close, ['input_number'])}
        ${this._groupEntity(gi, 'automation', '自動化 · 空白＝繼承全域', g.automation, ['automation', 'switch'])}
      </div>
    </div>`;
  }

  _groupEntity(gi, field, label, value, domains) {
    const domainData = escapeHtml((domains || []).join(','));
    if (!customElements.get('ha-entity-picker')) {
      return `<div class="field"><label>${escapeHtml(label)}</label><input data-group-field="${field}" data-group-index="${gi}" value="${escapeHtml(value || '')}" placeholder="空白＝繼承"></div>`;
    }
    return `<div class="field"><ha-entity-picker data-group-field="${field}" data-group-index="${gi}" data-value="${escapeHtml(value || '')}" data-label="${escapeHtml(label)}" data-domains="${domainData}" allow-custom-entity show-entity-id></ha-entity-picker></div>`;
  }

  _toggle(property, label, checked) {
    return `<label class="switch"><span>${escapeHtml(label)}</span><input type="checkbox" data-property="${property}" data-value-type="boolean" ${checked ? 'checked' : ''}></label>`;
  }

  _render() {
    if (!this.shadowRoot) return;
    const c = this._config;
    this.shadowRoot.innerHTML = `<style>${this.constructor.styles}</style><div class="editor">
      <section class="section"><h3>內容</h3><div class="grid">
        ${this._text('title', '標題', c.title, true)}
        <div class="field"><label>裝置型別</label><select data-property="device_type">${DEVICE_TYPES.map((type) => `<option value="${type}" ${type === c.device_type ? 'selected' : ''}>${escapeHtml(DEVICE_LABELS[type] || type)}</option>`).join('')}</select></div>
        <div class="field"><label>背景主題</label><select data-property="theme">${THEME_OPTIONS.map((option) => `<option value="${option.value}" ${option.value === c.theme ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}</select></div>
      </div></section>

      <section class="section"><h3>${c.groups.length ? '資料來源（全域默認）' : '資料來源'}</h3>
        <p class="hint">${c.groups.length ? '以下為全域默認值；各群組的空白欄位繼承這裡。' : '每項用 entity picker 選擇（依 domain 過濾），不需要手打 entity id。'}</p>
        <div class="grid">
          ${c.groups.length === 0 ? this._coverField(c.covers) : ''}
          ${this._entity('light_sensor', '決策光照 · sensor.*', c.light_sensor, ['sensor'])}
          ${this._entity('automation', '自動化 · automation.*／switch.*', c.automation, ['automation', 'switch'])}
          ${this._entity('threshold_open', '開啟門檻 · input_number.*', c.threshold_open, ['input_number'])}
          ${this._entity('threshold_close', '關閉門檻 · input_number.*', c.threshold_close, ['input_number'])}
        </div>
      </section>

      <section class="section"><h3>控制群組（進階）</h3>
        <div class="grid">${this._groupField(c.groups)}</div>
      </section>

      <section class="section"><h3>光照刻度</h3><div class="grid">
        ${this._text('light_label', '光照名稱（預設用 sensor 名稱，可自訂）', c.light_label, true)}
        <div class="field"><label>刻度最大值（scale_max）</label><input type="number" min="1" step="1" data-number="true" data-property="scale_max" value="${c.scale_max}"></div>
        ${this._text('unit', '單位', c.unit)}
      </div></section>

      <section class="section"><h3>規則說明（詳細抽屜）</h3><div class="grid">
        ${this._textarea('rules_text', '規則內容（留空＝用預設文字）', c.rules_text, '決策光照低於開啟門檻持續 → 開；高於關閉門檻持續 → 關（遲滯區內維持）。')}
        <div class="field"><label>規則文字大小（px，0＝自動）</label><input type="number" min="0" step="1" data-number="true" data-property="rules_font_size" value="${c.rules_font_size}"></div>
      </div></section>

      <section class="section"><h3>顯示選項</h3><div class="grid">
        ${this._toggle('show_gauge', '光照儀表（含可拖曳門檻）', c.show_gauge)}
        ${this._toggle('show_last_action', '最後動作（因果鏈）', c.show_last_action)}
        ${this._toggle('show_confidence', '位置可信度徽章', c.show_confidence)}
        ${this._toggle('draggable_thresholds', '門檻可於面板拖曳（僅管理員）', c.draggable_thresholds)}
        ${this._toggle('show_details', '詳細（規則）', c.show_details)}
      </div></section>
    </div>`;

    this.shadowRoot.querySelectorAll('ha-entity-picker').forEach((picker) => {
      picker.hass = this.hass;
      picker.value = picker.dataset.value || '';
      picker.label = picker.dataset.label || '';
      const domains = (picker.dataset.domains || '').split(',').filter(Boolean);
      if (domains.length) picker.includeDomains = domains;
    });
  }
}