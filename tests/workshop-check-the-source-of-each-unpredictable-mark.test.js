import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceOfEachMark} from '../src/workshop-check-the-source-of-each-unpredictable-mark.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sourceOfEachMark;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.source.run([trials.source.answer].flat()).plot.rows.map(r=>r[2]),["読み取った試料の異常を見て、扱いやすく整える","定められた手順で出力を作る","OSが扱う情報源から初期化された出力を使う"]);
 assert.deepEqual(trials.ready.run([trials.ready.answer].flat()).plot.rows.map(r=>r[2]),["64回／309回","64回／64回","今回は成功時だけ64件ずつ数えた"]);
 assert.deepEqual(trials.health.run([trials.health.answer].flat()).plot.rows.map(r=>r[3]),["通過","停止","停止","通過"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[2]),["失敗とし、その値で保護の仕事を進めない","OSの承認した乱数の仕組みを用いる","未知の予測しやすさも、別に評価する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-source-of-each-unpredictable-mark';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-each-workroom-a-separate-map"]),false);
 assert.equal(visible(["workshop-recognize-each-seal-without-confusing-their-marks"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(sourceOfEachMark).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-source-of-each-unpredictable-mark";
 const trials=[[[["run"],"二度の続き 同じ並び"],[["seed:different","run"],"二度の続き 違う並び"]],[[["run"],"受け取ったと数えた回数 64"],[["rule:all","run"],"受け取ったと数えた回数 309"],[["device:marks","rule:ready","run"],"返事を受け取らなかった数 0"]],[[["run"],"簡単な点検 通った"],[["word:flat","run"],"簡単な点検 止めた"],[["word:cluster","run"],"1の印の数 7"],[["word:alternating","run"],"交互なので分かる"]],[[["run"],"この点検では見つからない"],[["condition:down","run"],"番人の承認した印を受け取る"],[["condition:odd","run"],"使用を止める"]]];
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
