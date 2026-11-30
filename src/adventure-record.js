import {curriculumAreas, curriculumProgress, loadQuestCurriculum} from './quest-board.js';

export function openAdventureRecord(container, {opener, visited, milestones, completed}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board adventure-record';
  dialog.setAttribute('aria-labelledby', 'adventure-record-heading');
  dialog.innerHTML = `
    <h2 id="adventure-record-heading">冒険と学びの記録</h2>
    <section aria-labelledby="footprints-heading">
      <h3 id="footprints-heading">冒険の足跡</h3>
      <p>訪ねた土地 ${visited.length}か所・達成した依頼 ${completed.size}件</p>
      <ul class="footprints"></ul>
    </section>
    <section aria-labelledby="curriculum-progress-heading">
      <h3 id="curriculum-progress-heading">CS2023 全17分野の進み具合</h3>
      <p>関連する依頼をすべて達成した項目を数えます。</p>
      <p class="record-status" role="status">分野ごとの記録を読み込んでいます……</p>
      <button type="button" class="record-retry" hidden>もう一度読み込む</button>
      <ul class="curriculum-progress"></ul>
    </section>
    <form method="dialog"><button autofocus>記録を閉じる</button></form>`;
  const footprints = dialog.querySelector('.footprints');
  for (const text of [...milestones, ...visited]) {
    const item = document.createElement('li');
    item.textContent = text;
    footprints.append(item);
  }
  const status = dialog.querySelector('.record-status');
  const retry = dialog.querySelector('.record-retry');
  const list = dialog.querySelector('.curriculum-progress');
  function loadProgress() {
    retry.hidden = true;
    status.textContent = '分野ごとの記録を読み込んでいます……';
    loadQuestCurriculum().then(({items}) => {
      if (!dialog.isConnected) return;
      const progress = curriculumProgress(items, completed);
      list.innerHTML = Object.entries(curriculumAreas).map(([area, name]) => {
        const {topic, outcome} = progress[area];
        return `<li><h4>${name}</h4>
          <label>トピック ${topic.done} / ${topic.total}
            <progress max="${topic.total}" value="${topic.done}" aria-label="${name}のトピック"></progress>
          </label>
          <label>例示学習成果 ${outcome.done} / ${outcome.total}
            <progress max="${outcome.total}" value="${outcome.done}" aria-label="${name}の例示学習成果"></progress>
          </label></li>`;
      }).join('');
      status.textContent = '';
    }, () => {
      if (!dialog.isConnected) return;
      status.textContent = '分野ごとの記録を読み込めませんでした。';
      retry.hidden = false;
    });
  }
  retry.onclick = loadProgress;
  dialog.addEventListener('close', () => {
    dialog.remove();
    opener.focus();
  }, {once: true});
  container.append(dialog);
  dialog.showModal();
  loadProgress();
}
