import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {remoteRegisteredMemory} from '../src/workshop-place-a-record-in-the-other-workshops-allowed-tray.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=remoteRegisteredMemory;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.registered.run([trials.registered.answer].flat()).plot.rows.map(r=>r[2]),["許可と範囲が合う転送","書き込みを受け付けない","登録した操作を使えない"]);
 assert.deepEqual(trials.notice.run([trials.notice.answer].flat()).plot.rows.map(r=>r[1]),["その転送の完了を知らせる、約束した範囲の情報","受け手に分かるよう知らせ、別に処理する"]);
 assert.deepEqual(trials.replicas.run([trials.replicas.answer].flat()).plot.rows.map(r=>r[2]),["各場所の写しと順序をどの条件でそろえるか","データが使える時刻や通知をどう扱うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-place-a-record-in-the-other-workshops-allowed-tray';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-take-both-drawer-keys-in-the-same-order"]),false);
 assert.equal(visible(["workshop-keep-the-scroll-while-someone-is-still-reading-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(remoteRegisteredMemory).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-place-a-record-in-the-other-workshops-allowed-tray";
 const trials=[[[["cross","place","run"],"48と49が受け皿の外"],[["display","place","run"],"見本棚には札を置けない"],[["inside","place","run"],"44から47に四枚を置いた"]],[[["place","run"],"札は着いたが、係はまだ読んでいない"],[["bell","read","run"],"係が四枚の札を読んだと返事した"]],[[["write","read","run"],"手元は2、隣はまだ1"],[["copy","read","run"],"手元と隣で2を読めた"]]];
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
