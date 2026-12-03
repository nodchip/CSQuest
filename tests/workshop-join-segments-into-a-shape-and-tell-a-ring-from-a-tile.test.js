import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ContourCharmObjects} from '../src/workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ContourCharmObjects;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.contour.run([trials.contour.answer].flat()).plot.rows.map(r=>r[1]),["(0,0) と (1,0)","(1,0) と (1,1)","(1,1) と (0,1)","(0,1) と (0,0)"]);
 assert.deepEqual(trials.label.run([trials.label.answer].flat()).plot.rows.map(r=>r[2]),["外側の輪郭だけ","外側と内側の輪郭"]);
 assert.deepEqual(trials.limit.run([trials.limit.answer].flat()).plot.rows.map(r=>r[2]),["内側の輪郭を失う","輪郭が開いて見える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences"]),false);
 assert.equal(visible(["workshop-split-pictures-by-brightness-boundaries-and-connected-regions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ContourCharmObjects).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile";
 const trials=[[[["bottom","top","run"],"端がつながらない"],[["right","top","left","run"],"輪郭 閉じた"]],[[["run"],"濃い枠の数 9"],[["shape:ring","run"],"囲まれた空白 一か所"]],[[["run"],"見分けた結果 真ん中の空いた札"],[["view:coarse","run"],"囲まれた空白 見えなかった"],[["view:hidden","run"],"上の端の見え方 一部が見えない"]]];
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
