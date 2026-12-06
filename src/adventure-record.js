import {showAdventureModal} from './adventure-modal.js';
import {curriculumAreas, curriculumProgress, curriculumQuestProgress, loadQuestCurriculum} from './quest-board.js';
import {storyQuestAreas} from './story-quest-areas.js';
import {progressValue} from './progress-value.js';

export function completionMemento(collection, congratulations) {
  return `<section class="completion-certificate" aria-labelledby="completion-certificate-heading">
    <h3 id="completion-certificate-heading">全依頼達成の証</h3>
    <p>あなたは仲間とともに16の土地を巡り、すべての依頼を達成しました。</p>
    <p>達成した依頼 ${progressValue(collection.done, collection.total, '件（100%）')}</p>
  </section><h3>仲間からのお祝い</h3>${congratulations}`;
}

export function openAdventureRecord(container, {opener, visited, allies, storyTotal, milestones, completed, recent = [], titleFor, lessonFor, regions, regionFor, collection, congratulations}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board adventure-record';
  dialog.setAttribute('aria-labelledby', 'adventure-record-heading');
  dialog.innerHTML = `
    <h2 id="adventure-record-heading">冒険と学びの記録</h2>
    <dl class="record-totals">
      <div><dt>訪ねた土地</dt><dd><span class="metric-value">${visited.length}か所</span></dd></div>
      <div><dt>本編の仲間</dt><dd>${progressValue(allies, storyTotal, '人')}</dd></div>
      <div class="record-total-quests"><dt>達成した依頼</dt><dd>${progressValue(collection.done, collection.total, `件（${collection.percent}%）`)}</dd></div>
    </dl>
    <p class="record-milestone"></p>
    ${congratulations?`<details class="completion-memento">
      <summary>全依頼達成の記念</summary>
      ${completionMemento(collection, congratulations)}
    </details>`:''}
    <section aria-labelledby="record-recent-heading">
      <h3 id="record-recent-heading">最近達成した依頼</h3>
      ${recent.length ? '<ul class="record-recent"></ul>' : '<p>達成した依頼がここに並びます。</p>'}
    </section>
    <details class="learning-notes">
      <summary>学びのまとめ</summary>
      ${completed.size?`<div class="learning-note-filters">
       <label>依頼名・解説を検索 <input type="search" id="learning-notes-query"></label>
       <label>地域 <select id="learning-notes-region"><option value="">すべての地域</option></select></label>
       <label>分野 <select id="learning-notes-area" disabled><option value="">すべての分野</option></select></label>
      </div><p class="learning-notes-status" role="status"></p><ul class="learning-notes-list"></ul><button type="button" class="learning-notes-more" hidden>もっと見る</button>`:'<p>依頼を達成すると、ここで解説を読み返せます。</p>'}
    </details>
    <section aria-labelledby="curriculum-progress-heading">
      <h3 id="curriculum-progress-heading">CS2023 全17分野の進み具合</h3>
      <p>達成した依頼は、関連する分野すべてに反映します。</p>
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
  dialog.querySelector('.record-milestone').textContent=milestones.at(-1)??'物語の節目は、冒険を進めるとここに記録されます。';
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
        notes.isConnected&&mountLearningNotes(notes,{completed,titleFor,lessonFor,regions,regionFor})).catch(()=>{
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
    loadQuestCurriculum().then(({items,byQuest}) => {
      if (!dialog.isConnected) return;
      const progress = curriculumProgress(items, completed);
      const playable = new Map(byQuest);
      for (const [id, areas] of Object.entries(storyQuestAreas)) {
        playable.set(id, new Set([...(playable.get(id) ?? []), ...areas]));
      }
      const quests = curriculumQuestProgress(playable, completed);
      const started = [], waiting = [];
      for (const [area, name] of Object.entries(curriculumAreas)) {
        const {topic, outcome} = progress[area];
        const {done,total}=quests[area];
        const mastered = topic.total>0&&outcome.total>0&&topic.done===topic.total&&outcome.done===outcome.total;
        const row = `<li><h4>${name}</h4>${mastered?'<p class="record-area-complete">✓ 分野の学びをすべて達成</p>':''}
          <p class="record-area-quests">達成した依頼 <strong>${progressValue(done, total)}</strong></p>
          <progress max="${total}" value="${done}" aria-label="${name}の達成した依頼"></progress>
          <details><summary>CS2023の項目別の達成数</summary>
            <p>関連する依頼をすべて達成した項目</p>
            <p>トピック ${progressValue(topic.done, topic.total)}<br>例示学習成果 ${progressValue(outcome.done, outcome.total)}</p>
          </details></li>`;
        (done ? started : waiting).push(row);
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
    opener?.focus();
  }, {once: true});
  container.append(dialog);
  showAdventureModal(dialog);
  loadProgress();
  return dialog;
}
