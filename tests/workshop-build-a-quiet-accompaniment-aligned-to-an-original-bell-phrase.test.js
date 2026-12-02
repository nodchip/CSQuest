import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designAccompaniment} from '../src/workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designAccompaniment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["0秒。鐘が鳴る","0.5秒。鐘が鳴る","1.0秒。鐘が鳴る","1.5秒。鐘は休み"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["音の高さ、鳴り始めと休みを保つ","低い音を短く鳴らし、強さを小さくする","出力の最大値、拍の位置、休みを合わせて確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty"]),false);
 assert.equal(visible(["workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designAccompaniment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase";
 const trials=[[[["four","play","run"],"休みの四拍目にも低い鐘が鳴る"],[["four","one","three","play","run"],"低い鐘が一拍目と三拍目に合った"]],[[["loud","mix","run"],"音が重なるときの上限 1.09"],[["quiet","mix","run"],"音が重なるときの上限 0.14"]]];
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
