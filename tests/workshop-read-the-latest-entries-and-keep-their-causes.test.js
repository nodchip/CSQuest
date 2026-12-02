import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {storeConsistencyOrders} from '../src/workshop-read-the-latest-entries-and-keep-their-causes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=storeConsistencyOrders;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.linear.run([trials.linear.answer].flat()).plot.rows.map(r=>r[2]),["値2を書いた","値1が返った","なし"]);
 assert.deepEqual(trials.cause.run([trials.cause.answer].flat()).plot.rows.map(r=>r[1]),["「橋を開けた」と公開する","Aを読んで「渡れた」と返信する","その他の知らせ。AやBを読んでいない"]);
 assert.deepEqual(trials.conflicts.run([trials.conflicts.answer].flat()).plot.rows.map(r=>r[2]),["青札に版10（値8）","決めた規則で版10"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-latest-entries-and-keep-their-causes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-scroll-while-someone-is-still-reading-it"]),false);
 assert.equal(visible(["workshop-place-a-record-in-the-other-workshops-allowed-tray"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(storeConsistencyOrders).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-latest-entries-and-keep-their-causes";
 const trials=[[[["update","read","run"],"書き替えは済んだが、別館では1が読めた"],[["deliver","read","run"],"別館でも新しい2が読めた"]],[[["independent","reply","run"],"返事は届いたが、橋の知らせを待つ"],[["origin","run"],"橋の知らせが先に読めるようになった"]],[[["read","run"],"本館は5、別館は8"],[["toEast","toWest","read","run"],"両方の書庫で8を読めた"]]];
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
