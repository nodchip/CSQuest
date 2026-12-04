import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {defendEvidenceIntegrity} from '../src/workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=defendEvidenceIntegrity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["1番と3番があり、2番がない","その間に同じ受付に関する記録が一件ある","窓口は二つの時計を使う。時計のずれは未確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["番号の穴や記録が届かなくなることに気づく","同じ権限だけで記録と比較値を両方変えられないようにする","誤差を記録し、同じ事象の根拠を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-record-the-length-and-order-of-owned-loopback-ferry-messages"]),false);
 assert.equal(visible(["workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(defendEvidenceIntegrity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records";
 const trials=[[[["run"],"ない番号 2"],[["which:paired","run"],"時計のずれは未確認"],[["which:protected","run"],"三件ともある"]],[[["run"],"ない番号を記す"],[["alarm:stop","run"],"最後に届いた控えを保全"],[["alarm:clock","run"],"時計のずれを調べ"]]];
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
