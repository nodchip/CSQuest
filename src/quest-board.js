export const curriculumAreas = {
  AI: '人工知能', AL: 'アルゴリズムの基礎', AR: 'アーキテクチャと構成',
  DM: 'データ管理', FPL: 'プログラミング言語の基礎', GIT: 'グラフィックスと対話技術',
  HCI: '人とコンピューターの相互作用', MSF: '数学と統計の基礎', NC: 'ネットワークと通信',
  OS: 'オペレーティングシステム', PDC: '並列・分散コンピューティング', SDF: 'ソフトウェア開発の基礎',
  SE: 'ソフトウェア工学', SEC: 'セキュリティ', SEP: '社会・倫理・専門職',
  SF: 'システムの基礎', SPD: '専門プラットフォームの開発',
};

export const learningPaths = [
  { id: 'first', name: '精霊と始める', quests: ['workshop-opening', 'forest', 'branch', 'loop'] },
  { id: 'instructions', name: '工房と街の仕事を整える', quests: ['workshop-flower-lab', 'workshop-steps', 'city-sort', 'city-queue', 'archive-searches'] },
  { id: 'messages', name: '森と塔のネットワーク', quests: ['harbor-message', 'tower-name-lab', 'tower-http-request', 'tower-network-needs'] },
  { id: 'records', name: '台帳と観測の記録を読む', quests: ['valley-database-pipeline', 'valley-query-cards', 'observatory-classify', 'observatory-wind-records'] },
  { id: 'notices', name: '誰にでも案内を届ける', quests: ['river-signals', 'windmill-signals', 'guide-access', 'guide-training-sources'] },
];

export function readQuestAreas(text) {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  if (!header.startsWith('source_id,quest_ids,')) throw new Error('Unexpected curriculum evidence columns');
  const byQuest = new Map();
  for (const row of rows) {
    // The first two columns are identifiers; evidence paths in later columns are unused here.
    const [sourceId, ids] = row.split(',', 2);
    const area = sourceId.split('-')[0];
    const questIds = ids?.split(';').map(id => id.trim());
    if (!Object.hasOwn(curriculumAreas, area) || !questIds?.every(id => /^[a-z0-9-]+$/.test(id))) {
      throw new Error('Invalid curriculum evidence identifiers');
    }
    for (const id of questIds) {
      if (!byQuest.has(id)) byQuest.set(id, new Set());
      byQuest.get(id).add(area);
    }
  }
  return byQuest;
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

export function searchQuestCatalog(entries, { query = '', area = '', path = '', statuses = ['ready'] } = {}, context) {
  const words = query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const route = learningPaths.find(item => item.id === path);
  const entriesById = new Map(entries.map(entry => [entry.id, entry]));
  const ordered = route ? route.quests.map(id => entriesById.get(id)).filter(Boolean) : entries;
  return ordered.filter(entry => {
    const details = questBoardDetails(entry, context);
    if (!statuses.includes(details.status) || (area && !context.byQuest.get(entry.id)?.has(area))) return false;
    if (!words.length) return true;
    const text = [details.title, details.region, details.group, ...details.areas].join(' ').normalize('NFKC').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

let areaRequest;
function loadQuestAreas() {
  areaRequest ??= fetch('./docs/curriculum-verification.csv')
    .then(response => {
      if (!response.ok) throw new Error('Curriculum evidence unavailable');
      return response.text();
    })
    .then(readQuestAreas)
    .catch(error => { areaRequest = undefined; throw error; });
  return areaRequest;
}

export function openQuestBoard(container, { opener, entries, completed, discovered, lockHint, onChoose }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board';
  dialog.setAttribute('aria-labelledby', 'quest-board-heading');
  dialog.innerHTML = `
    <h2 id="quest-board-heading">学びの掲示板</h2>
    <form id="quest-board-search" aria-label="依頼を探す">
      <fieldset class="quest-board-status">
        <legend>表示する依頼</legend>
        <div><input type="checkbox" id="quest-board-ready" value="ready" checked> <label for="quest-board-ready">今受けられる依頼</label></div>
        <div><input type="checkbox" id="quest-board-locked" value="locked"> <label for="quest-board-locked">まだ受けられない依頼</label></div>
        <div><input type="checkbox" id="quest-board-completed" value="completed"> <label for="quest-board-completed">達成済みの依頼</label></div>
      </fieldset>
      <div class="quest-board-filters">
        <label for="quest-board-name">名前や地域</label>
        <input autofocus type="search" id="quest-board-name">
        <label for="quest-board-area">CS2023 の分野</label>
        <select id="quest-board-area" disabled><option value="">すべての分野</option></select>
        <label for="quest-board-path">学びの道</label>
        <select id="quest-board-path"><option value="">指定しない</option></select>
      </div>
      <button type="submit" class="primary">依頼を探す</button>
    </form>
    <p id="quest-board-load" role="status"></p>
    <p id="quest-board-count" role="status"></p>
    <button type="button" id="quest-board-show-all" hidden>すべての依頼を見る</button>
    <ul id="quest-board-results" class="quest-board-results"></ul>
    <nav class="actions" aria-label="検索結果のページ">
      <button type="button" id="quest-board-previous">前の10件</button>
      <button type="button" id="quest-board-next">次の10件</button>
    </nav>
    <form method="dialog"><button type="submit">掲示板を閉じる</button></form>
  `;
  const find = selector => dialog.querySelector(selector);
  const query = find('#quest-board-name');
  const area = find('#quest-board-area');
  const path = find('#quest-board-path');
  const load = find('#quest-board-load');
  const count = find('#quest-board-count');
  const list = find('#quest-board-results');
  const previous = find('#quest-board-previous');
  const next = find('#quest-board-next');
  const statusGroup = find('.quest-board-status');
  const statusOptions = [...statusGroup.querySelectorAll('input')];
  const showAll = find('#quest-board-show-all');
  for (const { id, name } of learningPaths) path.add(new Option(name, id));

  const context = { byQuest: new Map(), completed, discovered };
  let page = 0;
  let filters = { statuses: ['ready'] };
  const pageSize = 10;

  function update() {
    const matches = searchQuestCatalog(entries, filters, context);
    const first = page * pageSize;
    count.textContent = matches.length
      ? `${matches.length}件中 ${first + 1}〜${Math.min(first + pageSize, matches.length)}件`
      : filters.statuses.length === 0 ? '表示する依頼を選んでください。'
        : filters.statuses.length === 1 && filters.statuses[0] === 'ready' ? '今受けられる依頼は見つかりません。'
          : '条件に合う依頼はありません。';
    showAll.hidden = matches.length > 0 || filters.statuses.length === statusOptions.length;
    const focusedQuest = list.contains(document.activeElement) ? document.activeElement.dataset.questId : null;
    list.replaceChildren();
    for (const entry of matches.slice(first, first + pageSize)) {
      const card = document.createElement('li');
      const title = document.createElement('strong');
      const details = questBoardDetails(entry, context);
      title.textContent = details.title;
      const detail = document.createElement('span');
      const status = { ready: '受けられます', locked: '', completed: '達成済み' }[details.status];
      detail.textContent = [details.region, details.group, status, ...details.areas].filter(Boolean).join('・');
      card.append(title, detail);
      if (details.status === 'locked') {
        const hint = document.createElement('span');
        hint.textContent = lockHint(entry);
        card.append(hint);
      } else if (discovered.has(entry.region.id)) {
        const action = document.createElement('button');
        action.type = 'button';
        action.dataset.questId = entry.id;
        action.textContent = entry.ready ? '依頼を開く' : '地域の依頼を見る';
        action.setAttribute('aria-label', `${entry.title}の${entry.ready ? '依頼を開く' : '地域の依頼を見る'}`);
        action.onclick = () => { dialog.close(); onChoose(entry); };
        card.append(action);
      }
      list.append(card);
    }
    if (focusedQuest) list.querySelector(`[data-quest-id="${CSS.escape(focusedQuest)}"]`)?.focus();
    previous.disabled = page === 0;
    next.disabled = first + pageSize >= matches.length;
  }

  function applyFilters() {
    filters = { query: query.value, area: area.value, path: path.value, statuses: statusOptions.filter(option => option.checked).map(option => option.value) };
    page = 0;
    update();
  }
  statusGroup.onchange = applyFilters;
  showAll.onclick = () => {
    for (const option of statusOptions) option.checked = true;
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
    dialog.remove();
    if (opener.isConnected) opener.focus();
  });

  container.append(dialog);
  update();
  dialog.showModal();
  loadQuestAreas().then(areas => {
    if (!dialog.isConnected) return;
    context.byQuest = areas;
    for (const [id, label] of Object.entries(curriculumAreas)) area.add(new Option(label, id));
    area.disabled = false;
    update();
  }).catch(() => {
    if (dialog.isConnected) load.textContent = '分野を読み込めません。名前や学びの道で探せます。';
  });
}

