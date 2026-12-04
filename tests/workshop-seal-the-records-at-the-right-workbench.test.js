import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sealAtRightWorkbench} from '../src/workshop-seal-the-records-at-the-right-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sealAtRightWorkbench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.same.run([trials.same.answer].flat()).plot.rows.map(r=>r[2]),["69c4…c55a","69c4…c55a","このテストの出力が一致"]);
 assert.deepEqual(trials.batch.run([trials.batch.answer].flat()).plot.rows.map(r=>r[4]),["802 µs","202 µs","114 µs"]);
 assert.deepEqual(trials.auth.run([trials.auth.answer].flat()).plot.rows.map(r=>r[2]),["決められた暗号の結果を照合","確認後に使う","その記録は受け付けない"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["鍵、仕事量、入出力をそろえて測る","誰が鍵を使え、外へ出せるかを確認","既知の出力と認証の確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-seal-the-records-at-the-right-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-only-the-total-from-the-store-room"]),false);
 assert.equal(visible(["workshop-guard-the-assets-that-keep-it-running"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(sealAtRightWorkbench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-seal-the-records-at-the-right-workbench";
 const trials=[[[["run"],"69c4e0d8 6a7b0430 d8cdb780 70b4c55a"],[["slab:changed","run"],"見本と照合 違った"]],[[["run"],"全部の刻 10"],[["bench:inner","run"],"全部の刻 4"],[["bench:outer","run"],"全部の刻 15"],[["size:100","run"],"全部の刻 114"],[["bench:inner","run"],"全部の刻 202"]],[[["run"],"使える知らせ 渡し舟は昼の鐘で出る"],[["record:rejected","run"],"照合した結果 不一致"],[["record:waiting","run"],"照合した結果 未確認"]],[[["run"],"封をした札を渡せる"],[["act:key","run"],"鍵を持ち出せる"],[["kind:chest","run"],"鍵は箱に残す"],[["act:seal","run"],"封をした札を渡せる"]]];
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
