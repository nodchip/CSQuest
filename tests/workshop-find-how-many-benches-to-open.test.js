import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {howManyBenches} from '../src/workshop-find-how-many-benches-to-open.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=howManyBenches;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.fixed.run([trials.fixed.answer].flat()).plot.rows.map(r=>r[3]),["100秒","55秒","34秒","26.5秒","28.75秒"]);
 assert.deepEqual(trials.ceiling.run([trials.ceiling.answer].flat()).plot.rows.map(r=>r[1]),["約2.94倍","約3.77倍","約3.48倍","上限12.5倍"]);
 assert.deepEqual(trials.growing.run([trials.growing.answer].flat()).plot.rows.map(r=>r[2]),["100秒","101秒","103秒","107秒","115秒"]);
 assert.deepEqual(trials.survey.run([trials.survey.answer].flat()).plot.rows.map(r=>r[2]),["完了までの時間","待ち時間・処理量","転送量・通信時間・ばらつき"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-how-many-benches-to-open';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-show-the-flag-after-the-parcel-is-ready"]),false);
 assert.equal(visible(["workshop-wait-for-everyone-before-opening-the-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(howManyBenches).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-find-how-many-benches-to-open";
 const trials=[[[["run"],"全部の長さ 100刻"],[["count:2","run"],"全部の長さ 55刻"],[["count:4","run"],"全部の長さ 34刻"],[["count:8","run"],"全部の長さ 26.5刻"],[["count:16","run"],"全部の長さ 28.75刻"]],[[["work:grow","run"],"全部の長さ 100刻"],[["count:8","run"],"一台あたりの仕事 92刻、全部の長さ 107刻"],[["work:same","run"],"全部の長さ 26.5刻"]],[[["run"],"全部の長さとして書いた数 26.5刻"],[["traffic:none","run"],"全部の長さとして書いた数 19.5刻"],[["count:16","run"],"全部の長さとして書いた数 13.75刻"],[["traffic:full","run"],"全部の長さとして書いた数 28.75刻"]],[[["run"],"終えた束 一束"],[["count:8","run"],"全部の長さ 26.5刻"],[["work:grow","run"],"終えた束 8束"],[["count:1","run"],"全部の長さ 100刻"]]];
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
