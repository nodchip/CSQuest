import {adventureSaveKey, renderTitle, showTitleProgress} from './adventure-title.js';
import {applySettings, mountSettings} from './adventure-settings.js';
import {collectCompletedQuests,summarizeQuestCollection} from './quest-collection.js';

const app = document.querySelector('#app');
let loading = false;
let hasSave = false;
let warning = '';
let saved;
try {
  const raw = localStorage.getItem(adventureSaveKey);
  if (raw !== null) {
    saved = JSON.parse(raw);
    if (typeof saved?.place !== 'string' || !Array.isArray(saved.program)) throw new TypeError('invalid save');
    hasSave = true;
  }
} catch {
  warning = '以前の冒険の記録を読み込めませんでした。元の記録はそのまま残しています。';
}

async function enter(action, event) {
  if (loading) return;
  loading = true;
  const notice = app.querySelector('.notice');
  const button = event?.currentTarget;
  if (notice) {
    notice.hidden = false;
    notice.textContent = '冒険を準備しています……';
  }
  try {
    const game = await import('./app.js');
    if (notice?.isConnected) {
      notice.hidden = !warning;
      notice.textContent = warning;
    }
    await game.enterAdventure(action);
  } catch (error) {
    if (notice?.isConnected) notice.textContent = '冒険を読み込めませんでした。もう一度お試しください。';
    console.error(error);
  } finally {
    loading = false;
    if (button?.isConnected) button.focus({preventScroll:true});
  }
}

applySettings();
mountSettings();
renderTitle(app, {hasSave, warning, start: event => enter('start', event), resume: event => enter('resume', event)});
if (hasSave) {
  const label = app.querySelector('.title-progress');
  fetch('./quest-ids.json').then(response=>response.ok?response.json():[]).then(ids=>{
    if (!ids.length) return;
    const known = new Set(ids);
    showTitleProgress(label,summarizeQuestCollection(collectCompletedQuests(saved,known),known.size,saved.storyClimaxComplete));
  }).catch(()=>{});
}
if (location.hash === '#debug-resume' && new URLSearchParams(location.search).get('debug') === 'gathering') {
  enter('debug');
}
