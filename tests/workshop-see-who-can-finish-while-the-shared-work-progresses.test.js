import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {progressAndFairness} from '../src/workshop-see-who-can-finish-while-the-shared-work-progresses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=progressAndFairness;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.system.run([trials.system.answer].flat()).plot.rows.map(r=>r[2]),["読み直し","読み直し","読み直し"]);
 assert.deepEqual(trials.properties.run([trials.properties.answer].flat()).plot.rows.map(r=>r[1]),["活動が続くと、全体では誰かの処理が進む","各処理は自分の有限の手順で完了する","いつも同じ人が先に使える場合などを避ける条件"]);
 assert.deepEqual(trials.fair.run([trials.fair.answer].flat()).plot.rows.map(r=>r[1]),["同じ人に優先が集中すると、別の人が待つ","各人が順に進むには作業と引き渡しが終わる必要がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-see-who-can-finish-while-the-shared-work-progresses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agree-how-to-take-both-keys-before-starting"]),false);
 assert.equal(visible(["workshop-publish-a-new-record-without-changing-the-copy-being-read"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(progressAndFairness).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-see-who-can-finish-while-the-shared-work-progresses";
 const trials=[[[["a","run"],"全体は1件、乙は0件"],[["c","a","run"],"全体は3件、乙は0件"]],[[["rival","attempt","run"],"控えが古くなり、乙は書けなかった"],[["own","attempt","run"],"乙が今の控えを使って書いた"]],[[["priority","serve","serve","run"],"優先順では乙がまだ待つ"],[["arrival","serve","run"],"先着順で乙の仕事が済んだ"]]];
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
