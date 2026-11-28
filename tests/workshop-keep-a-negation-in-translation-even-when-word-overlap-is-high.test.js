import test from 'node:test';
import assert from 'node:assert/strict';
import {GateTranslationComparison} from '../src/workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=GateTranslationComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.alignment.run([trials.alignment.answer].flat()).plot.rows.map(r=>r[2]),["灯は条件","否定を残す","待つ期限"]);
 assert.deepEqual(trials.metric.run([trials.metric.answer].flat()).plot.rows.map(r=>r[3]),["閉じておく","開ける"]);
 assert.deepEqual(trials.tools.run([trials.tools.answer].flat()).plot.rows.map(r=>r[2]),["関連する掲示の順番","意味を保った英語","既存の係の中から一つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rank-notices-by-rare-words-and-measure-what-was-missed"]),false);
 assert.equal(visible(["workshop-extract-who-carried-what-and-whether-it-arrived"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(GateTranslationComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
