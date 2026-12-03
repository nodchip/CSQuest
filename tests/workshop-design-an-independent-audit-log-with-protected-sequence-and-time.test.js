import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {defensibleHarborAuditLog} from '../src/workshop-design-an-independent-audit-log-with-protected-sequence-and-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=defensibleHarborAuditLog;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["複数の記録を並べ、欠けた範囲を見つける","必要な識別情報で、担当と結果を振り返る","今回の掲示の更新には不要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["書込みだけを許す経路と、読む担当を分ける","範囲・連番と独立した場所で保護した照合値","出力が止まる場面と、意図した記録が届くかを試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-an-independent-audit-log-with-protected-sequence-and-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day"]),false);
 assert.equal(visible(["workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(defensibleHarborAuditLog).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-an-independent-audit-log-with-protected-sequence-and-time";
 const trials=[[[["run"],"200・鐘から2分"],[["detail:work","run"],"戸番・掲示を替えた"],[["detail:talk","run"],"仕事と関係ない私語"]],[[["run"],"番号の抜け 0件"],[["store:remote","run"],"別の係。掲示を変える人"],[["event:gap","run"],"番号の抜け 1件"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
