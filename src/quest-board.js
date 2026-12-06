import {showAdventureModal} from './adventure-modal.js';
import {storyQuestAreas} from './story-quest-areas.js';
export const curriculumAreas = {
  AI: '人工知能', AL: 'アルゴリズムの基礎', AR: 'アーキテクチャと構成',
  DM: 'データ管理', FPL: 'プログラミング言語の基礎', GIT: 'グラフィックスと対話技術',
  HCI: '人とコンピューターの相互作用', MSF: '数学と統計の基礎', NC: 'ネットワークと通信',
  OS: 'オペレーティングシステム', PDC: '並列・分散コンピューティング', SDF: 'ソフトウェア開発の基礎',
  SE: 'ソフトウェア工学', SEC: 'セキュリティ', SEP: '社会・倫理・専門職',
  SF: 'システムの基礎', SPD: '専門プラットフォームの開発',
};

function readCurriculum(text) {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  if (!header.startsWith('source_id,quest_ids,')) throw new Error('Unexpected curriculum evidence columns');
  const byQuest = new Map();
  const items = [];
  for (const row of rows) {
    // The first two columns are identifiers; evidence paths in later columns are unused here.
    const [sourceId, ids] = row.split(',', 2);
    const area = sourceId.split('-')[0];
    const questIds = ids?.split(';').map(id => id.trim());
    if (!Object.hasOwn(curriculumAreas, area) || !questIds?.every(id => /^[a-z0-9-]+$/.test(id))) {
      throw new Error('Invalid curriculum evidence identifiers');
    }
    items.push({area, sourceId, questIds});
    for (const id of questIds) {
      if (!byQuest.has(id)) byQuest.set(id, new Set());
      byQuest.get(id).add(area);
    }
  }
  return {byQuest, items};
}

export function readQuestAreas(text) {
  return readCurriculum(text).byQuest;
}

export function curriculumProgress(items, completed) {
  const progress = Object.fromEntries(Object.keys(curriculumAreas).map(area => [area, {
    topic: {total: 0, done: 0},
    outcome: {total: 0, done: 0},
  }]));
  for (const {area, sourceId, questIds} of items) {
    const kind = sourceId.split(':')[1];
    const count = progress[area][kind];
    if (!count) continue;
    count.total++;
    if (questIds.every(id => completed.has(id))) count.done++;
  }
  return progress;
}

export function curriculumQuestProgress(byQuest, completed) {
  const progress = Object.fromEntries(Object.keys(curriculumAreas).map(area => [area, {total: 0, done: 0}]));
  for (const [id, areas] of byQuest) {
    for (const area of areas) {
      progress[area].total++;
      if (completed.has(id)) progress[area].done++;
    }
  }
  return progress;
}

export function createQuestCatalog(regions, groups, titleFor, available) {
  const entries = [];
  const ids = new Set();
  for (const region of regions) {
    for (const group of groups[region.id]) {
      for (const id of group.quests) {
        if (ids.has(id)) continue;
        ids.add(id);
        entries.push({
          id, region, title: titleFor(id), group: group.title,
          ready: available.has(id), local: group.local === true,
        });
      }
    }
  }
  return entries;
}

export function questBoardDetails(entry, { byQuest, completed, discovered }) {
  const status = completed.has(entry.id) ? 'completed' : entry.ready ? 'ready' : 'locked';
  const locked = status === 'locked';
  return {
    status,
    title: locked ? '未公開の依頼' : entry.title,
    region: locked && !discovered.has(entry.region.id) ? 'まだ知らない土地' : entry.region.name,
    group: locked ? '' : entry.group,
    areas: [...(byQuest.get(entry.id) ?? [])].map(key => curriculumAreas[key]),
  };
}

const normalizeSearchText = text => text.normalize('NFKC').toLowerCase();
export const questSearchWords = query => normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
export function matchesQuestWords(text, words) {
  if (!words.length) return true;
  const normalized = normalizeSearchText(text);
  return words.every(word => normalized.includes(word));
}

export function searchQuestCatalog(entries, { query = '', area = '', statuses = ['ready'] } = {}, context) {
  const words = questSearchWords(query);
  return entries.filter(entry => {
    const details = questBoardDetails(entry, context);
    if (!statuses.includes(details.status) || (area && !context.byQuest.get(entry.id)?.has(area))) return false;
    return matchesQuestWords([details.title, details.region, details.group, ...details.areas].join(' '), words);
  });
}

let areaRequest;
let questAreaRequest;
export function playableQuestAreas(byQuest) {
  const playable = new Map(byQuest);
  for (const [id, areas] of Object.entries(storyQuestAreas)) {
    playable.set(id, new Set([...(byQuest.get(id) ?? []), ...areas]));
  }
  return playable;
}

export function loadQuestAreas() {
  questAreaRequest ??= fetch('./quest-area-index.json')
    .then(async response => {
      if (response.status === 404) return (await loadQuestCurriculum()).byQuest;
      if (!response.ok) throw new Error('Quest area index unavailable');
      const index = await response.json();
      return new Map(Object.entries(index).map(([id, areas]) => [id, new Set(areas)]));
    })
    .then(playableQuestAreas)
    .catch(error => { questAreaRequest = undefined; throw error; });
  return questAreaRequest;
}

export function loadQuestCurriculum() {
  areaRequest ??= fetch('./docs/curriculum-verification.csv')
    .then(response => {
      if (!response.ok) throw new Error('Curriculum evidence unavailable');
      return response.text();
    })
    .then(readCurriculum)
    .catch(error => { areaRequest = undefined; throw error; });
  return areaRequest;
}

export function openQuestBoard(container, { opener, entries, completed, discovered, lockHint, onChoose, onProgress, allComplete = false, view = {} }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board';
  dialog.setAttribute('aria-labelledby', 'quest-board-heading');
  dialog.innerHTML = `
    <h2 id="quest-board-heading">学びの掲示板</h2>
    <search>
    <form id="quest-board-search" method="get" aria-label="依頼を探す">
      <fieldset class="quest-board-status">
        <legend>表示する依頼</legend>
        <div><input type="checkbox" name="status" id="quest-board-ready" value="ready" checked> <label for="quest-board-ready">今受けられる依頼</label></div>
        <div><input type="checkbox" name="status" id="quest-board-locked" value="locked"> <label for="quest-board-locked">まだ受けられない依頼</label></div>
        <div><input type="checkbox" name="status" id="quest-board-completed" value="completed"> <label for="quest-board-completed">達成済みの依頼</label></div>
      </fieldset>
      <div class="quest-board-filters">
        <label>名前や地域
          <input autofocus type="search" name="q" autocapitalize="none" spellcheck="false" id="quest-board-name">
        </label>
        <label>CS2023 の分野
          <select name="area" id="quest-board-area" disabled><option value="">すべての分野</option></select>
        </label>
      </div>
    </form>
    </search>
    <p id="quest-board-load" role="status"></p>
    <p id="quest-board-count" role="status"></p>
    <button type="button" id="quest-board-show-all" hidden>すべての依頼を見る</button>
    <ul id="quest-board-results" class="quest-board-results"></ul>
    <nav class="actions" aria-label="検索結果のページ">
      <button type="button" id="quest-board-previous">前の10件</button>
      <button type="button" id="quest-board-next">次の10件</button>
    </nav>
    <button type="button" id="quest-board-progress">冒険と学びの記録</button>
    <form method="dialog"><button type="submit">掲示板を閉じる</button></form>
  `;
  const find = selector => dialog.querySelector(selector);
  const query = find('#quest-board-name');
  const area = find('#quest-board-area');
  const load = find('#quest-board-load');
  const count = find('#quest-board-count');
  const list = find('#quest-board-results');
  const previous = find('#quest-board-previous');
  const next = find('#quest-board-next');
  const navigation = previous.parentElement;
  const statusGroup = find('.quest-board-status');
  const statusOptions = [...statusGroup.querySelectorAll('input')];
  const showAll = find('#quest-board-show-all');
  let record;
  find('#quest-board-progress').onclick=event=>{
    const button=event.currentTarget;
    dialog.close();
    record=onProgress(button);
    record?.addEventListener('close',()=>{
      record=null;
      if(dialog.isConnected){showAdventureModal(dialog);button.focus();}
    },{once:true});
  };

  const context = { byQuest: new Map(), completed, discovered };
  let page = view.page ?? 0;
  let filters = view.filters ?? { statuses: ['ready'] };
  const pageSize = 10;
  query.value = filters.query ?? '';
  for (const option of statusOptions) option.checked = filters.statuses.includes(option.value);

  function update() {
    const matches = searchQuestCatalog(entries, filters, context);
    page = Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1));
    view.page = page;
    const first = page * pageSize;
    const celebrate = allComplete && filters.statuses.includes('ready') && !filters.statuses.includes('completed');
    count.textContent = matches.length
      ? `${matches.length}件中 ${first + 1}〜${Math.min(first + pageSize, matches.length)}件`
      : celebrate ? 'すべての依頼を達成しました！達成済みの依頼からいつでも振り返れます。'
        : filters.statuses.length === 0 ? '表示する依頼を選んでください。'
        : filters.statuses.length === 1 && filters.statuses[0] === 'ready' ? '今受けられる依頼は見つかりません。'
          : '条件に合う依頼はありません。';
    showAll.hidden = matches.length > 0 || filters.statuses.length === statusOptions.length;
    showAll.textContent = celebrate ? '達成済みの依頼を見る' : 'すべての依頼を見る';
    const focusedQuest = list.contains(document.activeElement) ? document.activeElement.dataset.questId : null;
    list.replaceChildren();
    for (const entry of matches.slice(first, first + pageSize)) {
      const card = document.createElement('li');
      const title = document.createElement('strong');
      const details = questBoardDetails(entry, context);
      title.textContent = details.title;
      const detail = document.createElement('span');
      detail.className = 'quest-board-meta inline-items';
      const status = { ready: '受けられます', locked: '', completed: '達成済み' }[details.status];
      const parts = [details.region, details.group, status, ...details.areas];
      for (const [index, text] of parts.entries()) {
        if (!text) continue;
        const part = document.createElement('span');
        if (index === 1) part.className = 'quest-board-meta-group';
        part.textContent = text + (parts.slice(index + 1).some(Boolean) ? '・' : '');
        detail.append(part);
      }
      if (details.status !== 'locked' && discovered.has(entry.region.id)) {
        const action = document.createElement('button');
        action.type = 'button';
        action.dataset.questId = entry.id;
        action.className = 'quest-board-row';
        action.setAttribute('aria-label', `${entry.title}の${entry.ready ? '依頼を開く' : '地域の依頼を見る'}`);
        const verb = document.createElement('span');
        verb.className = 'quest-board-row-action';
        verb.textContent = entry.ready ? '開く' : '地域へ';
        action.append(title, detail, verb);
        action.onclick = () => { dialog.close(); onChoose(entry); };
        card.append(action);
      } else {
        card.append(title, detail);
        if (details.status === 'locked') {
          const hint = document.createElement('span');
          hint.textContent = lockHint(entry);
          card.append(hint);
        }
      }
      list.append(card);
    }
    if (focusedQuest) list.querySelector(`[data-quest-id="${CSS.escape(focusedQuest)}"]`)?.focus();
    previous.disabled = page === 0;
    next.disabled = first + pageSize >= matches.length;
    navigation.hidden = matches.length <= pageSize;
  }

  function applyFilters() {
    filters = { query: query.value, area: area.disabled ? filters.area : area.value, statuses: statusOptions.filter(option => option.checked).map(option => option.value) };
    view.filters = filters;
    page = 0;
    update();
  }
  statusGroup.onchange = applyFilters;
  area.onchange = applyFilters;
  query.oninput = event => { if (!event.isComposing) applyFilters(); };
  query.oncompositionend = applyFilters;
  showAll.onclick = () => {
    const celebrate=allComplete&&filters.statuses.includes('ready')&&!filters.statuses.includes('completed');
    if(celebrate){query.value='';area.value='';}
    for (const option of statusOptions) option.checked = !celebrate || option.value==='completed';
    applyFilters();
    count.focus();
  };
  find('#quest-board-search').onsubmit = event => {
    event.preventDefault();
    applyFilters();
  };
  previous.onclick = () => { page--; update(); if (previous.disabled) count.focus(); };
  next.onclick = () => { page++; update(); if (next.disabled) count.focus(); };
  count.tabIndex = -1;
  dialog.addEventListener('close', () => {
    if(record)return;
    dialog.remove();
    if (opener.isConnected) opener.focus();
  });

  container.append(dialog);
  if (filters.area) {
    navigation.hidden = true;
    count.textContent = '分野を読み込んでいます……';
  }
  else update();
  showAdventureModal(dialog);
  loadQuestAreas().then(byQuest => {
    if (!dialog.isConnected) return;
    context.byQuest = byQuest;
    for (const [id, label] of Object.entries(curriculumAreas)) area.add(new Option(label, id));
    area.value = filters.area ?? '';
    area.disabled = false;
    update();
  }).catch(() => {
    if (!dialog.isConnected) return;
    filters = {...filters, area:''};
    update();
    load.textContent = '分野を読み込めません。名前や地域、依頼の状態で探せます。';
  });
}
