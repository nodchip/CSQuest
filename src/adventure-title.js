export const adventureSaveKey = 'csquest-workshop-journey-story-v2';

export function showTitleProgress(label, progress) {
  if (!progress || !label?.isConnected) return;
  const value = document.createElement('span');
  value.className = 'metric-value';
  value.textContent = `${progress.done} / ${progress.total}件`;
  label.replaceChildren(progress.complete ? '★ 全依頼達成　' : '依頼の達成　', value);
  label.hidden = false;
}

export function renderTitle(app, {hasSave, warning = '', start, resume, progress}) {
  app.innerHTML = `<section class="scene title-screen">
   <img src="./data/art/spirit-workshop.webp" width="1440" height="810" decoding="async" fetchpriority="high" alt="森のそばの精霊の工房">
   <div class="title-content">
    <h1>CS QUEST<span class="title-subtitle">～はじまりの工房～</span></h1>
    <p>森の工房から、精霊とともに各地を巡る冒険へ。<br>依頼を解決しながら、情報科学の考え方を学びます。</p>
    <p class="notice" role="status" ${warning ? '' : 'hidden'}></p>
    <p class="title-progress" hidden></p>
    <div class="actions">
     <button id="continue" ${hasSave ? 'class="primary"' : 'disabled'}>続きから</button>
     <button id="new" ${hasSave ? '' : 'class="primary"'}>冒険を始める</button>
    </div>
    <details><summary>このゲームについて</summary><p>学習内容は、情報科学のカリキュラム指針 <a href="https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm">Computer Science Curricula 2023</a> の全17分野を扱います。</p><p>風景や人物のイラストは、CS QUEST のために画像生成ツールを使って制作しました。</p></details>
   </div>
  </section>`;
  const notice = app.querySelector('.notice');
  notice.textContent = warning;
  showTitleProgress(app.querySelector('.title-progress'),progress);
  app.querySelector('#new').onclick = start;
  app.querySelector('#continue').onclick = resume;
}
