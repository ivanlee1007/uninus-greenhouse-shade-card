import { UninusGreenhouseShadeCard } from './card.js';
import { UninusGreenhouseShadeCardEditor } from './editor.js';

const CARD_TAG='uninus-greenhouse-shade-card';
const EDITOR_TAG='uninus-greenhouse-shade-card-editor';
const LEGACY_CARD_TAG='uninus-greenhouse-causal-card';
const VERSION=__CARD_VERSION__;
if(!customElements.get(EDITOR_TAG))customElements.define(EDITOR_TAG,UninusGreenhouseShadeCardEditor);
if(!customElements.get(CARD_TAG))customElements.define(CARD_TAG,UninusGreenhouseShadeCard);
// Legacy alias: dashboards saved before the rename keep working.
class UninusGreenhouseCausalCardLegacy extends UninusGreenhouseShadeCard{}
if(!customElements.get(LEGACY_CARD_TAG))customElements.define(LEGACY_CARD_TAG,UninusGreenhouseCausalCardLegacy);
window.customCards=window.customCards||[];
if(!window.customCards.some(card=>card.type===CARD_TAG))window.customCards.push({
  type:CARD_TAG,
  name:'UNiNUS Greenhouse Shade Card',
  description:'Greenhouse shade card — shows why a facility device (shade) is in its current state, with draggable light thresholds.',
  preview:true,
  documentationURL:'https://github.com/ivanlee1007/uninus-greenhouse-shade-card',
});
console.info(`%c UNiNUS GREENHOUSE SHADE CARD %c v${VERSION} `,'color:#10241d;background:#ffd54a;font-weight:800;padding:3px 6px','color:#fff;background:#18382e;padding:3px 6px');