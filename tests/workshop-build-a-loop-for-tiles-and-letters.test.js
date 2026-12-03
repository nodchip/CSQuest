import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {loopForTilesAndLetters} from '../src/workshop-build-a-loop-for-tiles-and-letters.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=loopForTilesAndLetters;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.array.run([trials.array.answer].flat()).plot.rows.map(r=>r[2]),["合計=0","空の配列から読まない","合計に読んだ値を足す","次の要素と残りの件数"]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[2]),["14","7","0"]);
 assert.deepEqual(trials.text.run([trials.text.answer].flat()).plot.rows.map(r=>r[2]),["4","0","1","終わりなし（−1）"]);
 assert.deepEqual(trials.encode.run([trials.encode.answer].flat()).plot.rows.map(r=>r[2]),["00052303","00054303","飛ぶ位置に対応する差を入れる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-loop-for-tiles-and-letters';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-a-rule-into-orders-for-the-shutter"]),false);
 assert.equal(visible(["workshop-use-the-right-starting-point-for-an-address"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(loopForTilesAndLetters).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-loop-for-tiles-and-letters";
 const trials=[[[["run"],"札がない棚を読もうとした"],[["plan:ready","run"],"読んだ札の数 0、合計 0"],[["plan:single","load:two","run"],"棚の途中を読もうとした"],[["plan:ready","run"],"読んだ札の数 2、合計 7"]],[[["run"],"合計 14"],[["load:two","run"],"合計 7"],[["load:empty","run"],"合計 0"]],[[["run"],"終わり札までの枠 4"],[["letter:empty","run"],"終わり札までの枠 0"],[["letter:center","run"],"終わり札までの枠 1"],[["letter:unfinished","run"],"渡された範囲には終わり札がない"]],[[["run"],"道具の印 00 05 23 03"],[["width:one","run"],"数の札が使う四枠のうち一枠しか取れない"],[["item:words","run"],"終わり札までの枠 4"],[["width:four","run"],"次を読むための枠がそろわない"]]];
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
