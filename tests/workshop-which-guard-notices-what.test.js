import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhichGuardNoticesWhatTrials} from '../src/workshop-which-guard-notices-what.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhichGuardNoticesWhatTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.firewall.run([trials.firewall.answer].flat()).plot.rows.map(r=>r[2]),["通す","通す","止める","期限切れ","止める"]);
 assert.deepEqual(trials.intrusion.run([trials.intrusion.answer].flat()).plot.rows.map(r=>r[1]),["0","1","2"]);
 assert.deepEqual(trials.intrusion.run([trials.intrusion.answer].flat()).plot.rows.map(r=>r[2]),["2","2","0"]);
 assert.deepEqual(trials.files.run([trials.files.answer].flat()).plot.rows.map(r=>r[1]),["隔離","隔離なし","隔離"]);
 assert.deepEqual(trials.files.run([trials.files.answer].flat()).plot.rows.map(r=>r[2]),["隔離","隔離","隔離"]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[0]),["ファイアウォール","侵入検知（IDS）","ウイルス対策"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-which-guard-notices-what';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-seal-the-message-and-check-its-source"]),false);
 assert.equal(visible(["workshop-different-locks-for-different-doors"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhichGuardNoticesWhatTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-which-guard-notices-what";
 const trials=[[[["run"],"門を通ったか 通った"],[["letter:late","run"],"門を通ったか 止まった"],[["letter:new","run"],"門を通ったか 止まった"],[["policy:open","run"],"門を通ったか 通った"],[["letter:asked","policy:closed","run"],"門を通ったか 止まった"]],[[["run"],"必要な知らせの見逃し 0"],[["level:4","run"],"必要な知らせの見逃し 1"],[["level:6","run"],"必要な知らせの見逃し 2"]],[[["run"],"気づかずに見過ごした包み 1"],[["cards:new","run"],"間違って留めた包み 1"],[["cards:review","run"],"間違って留めた包み 0"]],[[["run"],"門を通すか決める"],[["desk:watch","run"],"調べる必要がある場合に合図を出す"],[["desk:check","run"],"調べる間は荷を脇に置く"]]];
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
