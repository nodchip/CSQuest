import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOpenDifferentShelvesThroughOnePlaceTrials} from '../src/workshop-open-different-shelves-through-one-place.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOpenDifferentShelvesThroughOnePlaceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.partition.run([trials.partition.answer].flat()).plot.rows.map(r=>r[0]),["物理の装置","パーティションなどの領域","ファイルシステム","マウント"]);
 assert.deepEqual(trials.styles.run([trials.styles.answer].flat()).plot.rows.map(r=>r[0]),["別の領域に永続化した記録を使う","遠くの仲間の記録を共用する","同じ内容を別の道から使う","増える一時データを置く"]);
 assert.deepEqual(trials.interfaces.run([trials.interfaces.answer].flat()).plot.rows.map(r=>r[1]),["ディスクのファイル","パイプ","文字装置"]);
 assert.deepEqual(trials.vfs.run([trials.vfs.answer].flat()).plot.rows.map(r=>r[0]),["つなぐ","名前から探す","取り外す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-open-different-shelves-through-one-place';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-room-for-the-next-ledger"]),false);
 assert.equal(visible(["workshop-follow-a-name-to-the-right-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOpenDifferentShelvesThroughOnePlaceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-open-different-shelves-through-one-place";
 const trials=[[[["reserve","run"],"扉の先 まだつないでいない"],[["arrange","connect","run"],"扉の先 東の書庫"]],[[["run"],"扉の先 工房の控え"],[["source:remote","run"],"扉の先 遠くの仲間の控え"],[["source:bound","run"],"扉の先 工房の控え"],[["source:temporary","run"],"扉の先 作業中の札"]],[[["run"],"開いた口から読めた印 AB"],[["entry:pipe","run"],"開いた口から読めた印 CD"],[["entry:drop","run"],"渡した印を後から読めるか 読めない"]],[[["disconnect","run"],"返事 開いている本がある"],[["close","disconnect","run"],"返事 書きかけの記録がある"],[["finish","disconnect","run"],"返事 道を外した"]]];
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
