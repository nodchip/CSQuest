import {showAdventureModal} from './adventure-modal.js';
import {curriculumAreas, curriculumProgress, loadQuestCurriculum} from './quest-board.js';

export function openAdventureRecord(container, {opener, visited, milestones, completed, recent = [], titleFor, lessonFor}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board adventure-record';
  dialog.setAttribute('aria-labelledby', 'adventure-record-heading');
  dialog.innerHTML = `
    <h2 id="adventure-record-heading">冒険と学びの記録</h2>
    <p class="record-totals">訪ねた土地 ${visited.length}か所・達成した依頼 ${completed.size}件</p>
    <section aria-labelledby="record-recent-heading">
      <h3 id="record-recent-heading">最近達成した依頼</h3>
      ${recent.length ? '<ul class="record-recent"></ul>' : '<p>達成した依頼がここに並びます。</p>'}
    </section>
    <details class="learning-notes">
      <summary>学びのまとめ</summary>
      ${completed.size?'<p>達成した依頼の「情報科学とのつながり」を、最近達成した順に読み返せます。</p><label>分野 <select id="learning-notes-area" disabled><option value="">すべての分野</option></select></label><p class="learning-notes-status" role="status"></p><ul class="learning-notes-list"></ul><button type="button" class="learning-notes-more" hidden>もっと見る</button>':'<p>依頼を達成すると、ここで解説を読み返せます。</p>'}
    </details>
    <section aria-labelledby="curriculum-progress-heading">
      <h3 id="curriculum-progress-heading">CS2023 全17分野の進み具合</h3>
      <p>関連する依頼をすべて達成した項目を数えます。</p>
      <p class="record-status" role="status">分野ごとの記録を読み込んでいます……</p>
      <button type="button" class="record-retry" hidden>もう一度読み込む</button>
      <ul class="curriculum-progress"></ul>
      <details class="record-unstarted" hidden>
        <summary>未着手の分野</summary>
        <ul class="curriculum-progress"></ul>
      </details>
    </section>
    <details>
      <summary>冒険の足跡</summary>
      <ul class="footprints"></ul>
    </details>
    <form method="dialog"><button autofocus>記録を閉じる</button></form>`;
  for (const title of recent) {
    const item = document.createElement('li');
    item.textContent = title;
    dialog.querySelector('.record-recent').append(item);
  }
  const footprints = dialog.querySelector('.footprints');
  for (const text of [...milestones, ...visited]) {
    const item = document.createElement('li');
    item.textContent = text;
    footprints.append(item);
  }
  const notes=dialog.querySelector('.learning-notes');
  if(completed.size){
    let loading;
    notes.ontoggle=()=>{
      if(!notes.open||loading)return;
      const status=notes.querySelector('.learning-notes-status');
      status.textContent='まとめを読み込んでいます……';
      loading=import('./learning-notes.js').then(({mountLearningNotes})=>
        notes.isConnected&&mountLearningNotes(notes,{completed,titleFor,lessonFor})).catch(()=>{
        loading=undefined;
        status.textContent='まとめを読み込めませんでした。いったん閉じてから開き直してください。';
      });
    };
  }
  const status = dialog.querySelector('.record-status');
  const retry = dialog.querySelector('.record-retry');
  const list = dialog.querySelector('.curriculum-progress');
  const unstarted = dialog.querySelector('.record-unstarted');
  function loadProgress() {
    retry.hidden = true;
    status.textContent = '分野ごとの記録を読み込んでいます……';
    loadQuestCurriculum().then(({items}) => {
      if (!dialog.isConnected) return;
      const progress = curriculumProgress(items, completed);
      const started = [], waiting = [];
      for (const [area, name] of Object.entries(curriculumAreas)) {
        const {topic, outcome} = progress[area];
        const row = `<li><h4>${name}</h4>
          <label>トピック ${topic.done} / ${topic.total}
            <progress max="${topic.total}" value="${topic.done}" aria-label="${name}のトピック"></progress>
          </label>
          <label>例示学習成果 ${outcome.done} / ${outcome.total}
            <progress max="${outcome.total}" value="${outcome.done}" aria-label="${name}の例示学習成果"></progress>
          </label></li>`;
        (topic.done || outcome.done ? started : waiting).push(row);
      }
      list.innerHTML = started.join('');
      unstarted.querySelector('ul').innerHTML = waiting.join('');
      unstarted.hidden = waiting.length === 0;
      unstarted.querySelector('summary').textContent = `未着手の分野（${waiting.length}）`;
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
  showAdventureModal(dialog);
  loadProgress();
}
