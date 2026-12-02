import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLockEvidenceTrials} from '../src/workshop-lock-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLockEvidenceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[0,2],1,0]);
 assert.deepEqual(trials.traces.run([0,2]).plot.rows.map(r=>r.at(-1)),['あり','なし','あり','なし']);
 assert.equal(trials.traces.run([2]).ok,false);
 assert.match(trials.handoff.run([1]).plot.rows[0][2],/先に完了/);
 assert.deepEqual(trials.tool.run([0]).plot.rows.map(r=>r[1]),['なし','あり']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lock-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-intervening-calls"]),false);
 assert.equal(visible(["workshop-independent-iterations"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopLockEvidenceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-lock-evidence";
 const trials=[[[["run"],"共通の鍵 なし、鍵だけで見た警告 あり"],[["record:locked","run"],"共通の鍵 帳面の鍵、鍵だけで見た警告 なし"],[["record:signal","run"],"共通の鍵 なし、鍵だけで見た警告 あり"],[["record:reads","run"],"共通の鍵 なし、鍵だけで見た警告 なし"]],[[["read","run"],"ビオが見た数 3、合図を受けてから読んだ いいえ"],[["write","signal","run"],"ビオが見た数 3"],[["read","run"],"ビオが見た数 9、合図を受けてから読んだ はい"]],[[["run"],"鍵の決まりを外れたところ 鍵を持たずに書く"],[["plan:borrow","run"],"鍵の決まりを外れたところ なし"]]];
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
