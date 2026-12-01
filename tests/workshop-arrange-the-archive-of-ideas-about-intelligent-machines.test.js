import test from 'node:test';
import assert from 'node:assert/strict';
import {intelligenceHistoryExhibitCases} from '../src/workshop-arrange-the-archive-of-ideas-about-intelligent-machines.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=intelligenceHistoryExhibitCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.early.run([trials.early.answer].flat()).plot.rows.map(r=>r[2]),["相手が誰かを対話から見分ける模倣ゲームを論じる","翌年の研究会で、言語、抽象化、問題解決、学習などを研究する計画"]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[2]),["計算機の注文から足りない部品を調べる","候補を比べて目的に合うものを探す"]);
 assert.deepEqual(trials.learning.run([trials.learning.answer].flat()).plot.rows.map(r=>r[2]),["畳み込みつながりに重みを付けた計算の網を訓練して画像を分類","注意の仕組みを中心にしたモデルで機械翻訳を評価"]);
 assert.deepEqual(trials.mixed.run([trials.mixed.answer].flat()).plot.rows.map(r=>r[1]),["学習で補助の構成を提案し、記号規則で証明の手順を探す","問題の表現、探索、学習、性能の評価"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-arrange-the-archive-of-ideas-about-intelligent-machines';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port"]),false);
 assert.equal(visible(["workshop-ask-what-it-means-for-the-letter-room-to-understand"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(intelligenceHistoryExhibitCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
