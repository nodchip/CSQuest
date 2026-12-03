import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeNoticeColorLayoutGestalt} from '../src/workshop-check-text-contrast-and-group-related-parts-of-a-route-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeNoticeColorLayoutGestalt;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["6.49 : 1","2.66 : 1","WCAG AAの通常テキストの比は4.5 : 1以上"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["別の門の近くに見えないか","次の見出しと混ざらないか","視覚以外の順や狭い画面でも対応するか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-text-contrast-and-group-related-parts-of-a-route-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-controller-and-redundant-feedback-for-a-guide-device"]),false);
 assert.equal(visible(["workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(routeNoticeColorLayoutGestalt).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-text-contrast-and-group-related-parts-of-a-route-notice";
 const trials=[[[["run"],"目安を満たした"],[["ink:light","run"],"目安に届かなかった"],[["labels:written","run"],"西門は閉鎖中、東門は通れる"],[["ink:dark","run"],"目安を満たした"]],[[["run"],"西門・閉鎖中、東門・通れます"],[["layout:apart","run"],"読んだ順ではつながらない"],[["order:east","run"],"東門、西門、閉鎖中"],[["layout:together","run"],"東門・通れます、西門・閉鎖中"]]];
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
