import test from 'node:test';
import assert from 'node:assert/strict';
import {oneLightMarkTwoPaths} from '../src/workshop-send-one-light-mark-through-two-paths.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=oneLightMarkTwoPaths;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.single.run([trials.single.answer].flat()).plot.rows.map(r=>r[2]),["同じ設定で多く送る","出口ごとの検出数と割合","位相の設定によって出口の割合が変わる"]);
 assert.deepEqual(trials.phase.run([trials.phase.answer].flat()).plot.rows.map(r=>r[1]),["100%","約85.36%","50%","0%"]);
 assert.deepEqual(trials.counts.run([trials.counts.answer].flat()).plot.rows.map(r=>r[3]),["30%","50.8%","85.1%"]);
 assert.deepEqual(trials.mark.run([trials.mark.answer].flat()).plot.rows.map(r=>r[2]),["100%・0%","50%・50%","分布だけが設定で変わる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-one-light-mark-through-two-paths';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-open-only-the-right-parcel-at-the-guarded-bench"]),false);
 assert.equal(visible(["workshop-add-the-records-without-opening-their-seals"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(oneLightMarkTwoPaths).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
