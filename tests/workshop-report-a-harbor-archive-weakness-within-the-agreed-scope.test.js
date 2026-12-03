import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {authorizedDisclosure} from '../src/workshop-report-a-harbor-archive-weakness-within-the-agreed-scope.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=authorizedDisclosure;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["架空の記録だけを使う講習窓口","運用中の記録や影響が見えたら作業を止める","担当の窓口が受け付ける"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["担当、事象、時刻、影響の可能性","どこで、誰が、何を確かめてよいか","修正状況と理解に必要な範囲について担当者が相談"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-report-a-harbor-archive-weakness-within-the-agreed-scope';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting"]),false);
 assert.equal(visible(["workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(authorizedDisclosure).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-report-a-harbor-archive-weakness-within-the-agreed-scope";
 const trials=[[[["run"],"取り決めの範囲に収まる"],[["desk:actual","run"],"認められた場所の範囲を越える"],[["action:pause","run"],"名簿を書き写さず"]],[[["run"],"今回の確認の許しはまだ分からない"],[["permission:current","report:all","run"],"別の人の記録まで知られる"],[["report:handler","run"],"担当へ何が起きたかだけ伝える"]]];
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
