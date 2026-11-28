import test from 'node:test';
import assert from 'node:assert/strict';
import {relationalMountainWeatherCases} from '../src/workshop-share-one-mountain-weather-record-between-the-travelers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=relationalMountainWeatherCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.relation.run([trials.relation.answer].flat()).plot.rows.map(r=>r[1]),["訪れる関係","同じ峠を使う人が共有する状態","使う峠の天気を条件にする。天気が分かれば人ごとの遅れは独立と仮定"]);
 assert.deepEqual(trials.numbers.run([trials.numbers.answer].flat()).plot.rows.map(r=>r[2]),["0.199","0.0961"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[1]),["人と峠の関係に応じ、同じ確率規則から個々のつながりを作る","二つの色の組に無向の重みを置く","日をまたぐ隠れ状態と、その日の観測をつなぐ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-one-mountain-weather-record-between-the-travelers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-close-or-open-an-evidence-path-before-reading-the-lamps"]),false);
 assert.equal(visible(["workshop-draw-one-lantern-color-at-a-time-from-its-neighbors"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(relationalMountainWeatherCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
