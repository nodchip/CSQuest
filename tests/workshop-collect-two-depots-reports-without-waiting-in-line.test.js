import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {crossSiteParallelReduction} from '../src/workshop-collect-two-depots-reports-without-waiting-in-line.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=crossSiteParallelReduction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.overlap.run([trials.overlap.answer].flat()).plot.rows.map(r=>r[2]),["7","11","電信の返事は不要"]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[1]),["0.1秒","20 MiB","10 MiB/秒"]);
 assert.deepEqual(trials.timeout.run([trials.timeout.answer].flat()).plot.rows.map(r=>r[1]),["7を報告済み","返信がまだない","両方の報告が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collect-two-depots-reports-without-waiting-in-line';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-each-workshops-place-in-a-shared-record"]),false);
 assert.equal(visible(["workshop-send-separate-tag-piles-and-sum-the-replies"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(crossSiteParallelReduction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-collect-two-depots-reports-without-waiting-in-line";
 const trials=[[[["west","tick","east","heading","tick","run"],"帳面が7刻みでそろった"],[["reset","west","east","heading","tick","tick","run"],"帳面が5刻みでそろった"]],[[["small","trip","run"],"かかった時間は0.2刻み"],[["large","trip","run"],"かかった時間は2.1刻み"],[["fast","trip","run"],"かかった時間は1.1刻み"]],[[["wait","partial","run"],"確認済みは西7。東は未着"],[["retry","take","run"],"東11が届き、合計は18"],[["take","run"],"同じ印の返事は足さず、合計は18"]]];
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
