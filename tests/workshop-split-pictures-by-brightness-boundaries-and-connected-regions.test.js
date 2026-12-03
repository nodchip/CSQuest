import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ThreeWaysToSegment} from '../src/workshop-split-pictures-by-brightness-boundaries-and-connected-regions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ThreeWaysToSegment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.threshold.run([trials.threshold.answer].flat()).plot.rows.map(r=>r[2]),["全体が暗い","全体が明るい"]);
 assert.deepEqual(trials.edge.run([trials.edge.answer].flat()).plot.rows.map(r=>r[3]),["品物の縁に沿う明暗の変化"]);
 assert.deepEqual(trials.grow.run([trials.grow.answer].flat()).plot.rows.map(r=>r[2]),["つながる隣で、種の値との差が１以内"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-split-pictures-by-brightness-boundaries-and-connected-regions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-human-oversight-and-read-where-responsibility-lies"]),false);
 assert.equal(visible(["workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ThreeWaysToSegment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-split-pictures-by-brightness-boundaries-and-connected-regions";
 const trials=[[[["limit:5","run"],"札の中で見落とした場所 なし"],[["scene:shadow","run"],"札の中で見落とした場所 3、4"],[["limit:3","run"],"札として選んだ場所 3、4、5"]],[[["run"],"全部の境目の数 2"],[["scene:shadow","run"],"付いた境目の印 3と4の間、5と6の間"],[["scene:texture","run"],"全部の境目の数 4"]],[[["run"],"続けて印を付けた場所 2、3"],[["seed:5","run"],"続けて印を付けた場所 5、6"],[["seed:2","difference:6","run"],"続けて印を付けた場所 1、2、3、4、5、6"]]];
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
