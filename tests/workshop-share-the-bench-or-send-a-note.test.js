import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopShareTheBenchOrSendANoteTrials} from '../src/workshop-share-the-bench-or-send-a-note.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopShareTheBenchOrSendANoteTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.thread.run([trials.thread.answer].flat()).plot.rows.map(r=>r[0]),["スレッドA","スレッドB","別プロセスの仕事"]);
 assert.deepEqual(trials.experiment.run([trials.experiment.answer].flat()).plot.rows.map(r=>r[3]),["6","4","4"]);
 assert.deepEqual(trials.benefit.run([trials.benefit.answer].flat()).plot.rows.map(r=>r[1]),["待つ作業の代わりに、計算できる作業を実行する","二つの仕事を同時に実行できる","複数の作業から結果を変更する"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[0]),["共同の在庫表を数える独立した作業","別の道具へ入力を渡し、結果を受け取る","順にしか進められない二つの手順"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-the-bench-or-send-a-note';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-the-cost-of-crossing-the-gate"]),false);
 assert.equal(visible(["workshop-check-who-may-change-the-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopShareTheBenchOrSendANoteTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-share-the-bench-or-send-a-note";
 const trials=[[[["east","east","run"],"東の職人 2手"],[["west","run"],"西の職人 1手"]],[[["add","run"],"机の札 6"],[["copy","mark","run"],"手元の結果 9"],[["pipe","send","add","run"],"返事 まだ届いていない"],[["reply","run"],"返事 6"]],[[["run"],"二件が終わるまで 6刻"],[["plan:switch","run"],"二件が終わるまで 5刻"],[["plan:two","run"],"二件が終わるまで 4刻"]],[[["when:wait","run"],"仕分け先で見える控え 2件"],[["plan:pipe","when:early","run"],"仕分け先で見える控え 0件"],[["when:wait","run"],"受け取った合計 5"]]];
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
