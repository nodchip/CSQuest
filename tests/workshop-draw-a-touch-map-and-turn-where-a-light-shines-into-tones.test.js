import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopSensoryTransforms} from '../src/workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopSensoryTransforms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.touch.run([trials.touch.answer].flat()).plot.rows.map(r=>r[2]),["あり","なし"]);
 assert.deepEqual(trials.map.run([trials.map.answer].flat()).plot.rows.map(r=>r[3]),["押された区画だけ濃く","同じ決まり"]);
 assert.deepEqual(trials.tone.run([trials.tone.answer].flat()).plot.rows.map(r=>r[2]),["点灯が二つなので同じ長さ","点灯が二つなので同じ長さ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-generated-repairs-with-the-details-that-survived"]),false);
 assert.equal(visible(["workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopSensoryTransforms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones";
 const trials=[[[["finger:3","run"],"先の印 触れた"],[["stand:empty","run"],"先の印 何も触れていない"],[["stand:present","finger:1","run"],"指の曲がった位置 1"]],[[["run"],"札で分かる場所 下の横一列"],[["mode:number","run"],"札で分かる場所 場所は分からない"],[["press:left","run"],"押した枠の数 2"],[["mode:full","run"],"札で分かる場所 左の縦一列"]],[[["run"],"音の順 低い音、中くらいの音"],[["lamp:right","run"],"音の順 中くらいの音、高い音"],[["mode:count","run"],"音の順 中くらいの音、中くらいの音"],[["lamp:left","run"],"音の順 中くらいの音、中くらいの音"]]];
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
