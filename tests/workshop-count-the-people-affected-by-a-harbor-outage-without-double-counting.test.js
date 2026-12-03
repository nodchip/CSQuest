import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborOutageImpact} from '../src/workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborOutageImpact;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["27人","18人","６人"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["39人中14人","確認できた39人のうち、紙での回復を確認できていない","港へ来られなかった人、遅れの影響はまだ測っていない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety"]),false);
 assert.equal(visible(["workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborOutageImpact).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting";
 const trials=[[[["run"],"この数え方で影響が出た人数 45"],[["tally:one","run"],"この数え方で影響が出た人数 39"],[["tally:both","run"],"この数え方で影響が出た人数 33"]],[[["run"],"再開で解決できたか未確認 39"],[["desk:paper","run"],"再開で解決できたか未確認 25"],[["report:open","run"],"人数と遅れを把握できない"]]];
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
