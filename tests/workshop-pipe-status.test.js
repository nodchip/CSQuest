import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPipeStatusTrials} from '../src/workshop-pipe-status.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPipeStatusTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.streams.run([0]).plot.rows.map(r=>r.slice(1)),[['blue、red','2','warning'],['blue、red、warning','3','集計へ']]);
 assert.deepEqual(trials.statuses.run([2]).plot.rows.map(r=>r.slice(1)),[['2','7、0、0','0'],['2','7、0、0','7']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pipe-status';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='script-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-starting-tools"]),false);
 assert.equal(visible(["workshop-starting-tools","workshop-exchanged-tiles"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPipeStatusTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pipe-status";
 const trials=[[[["count","read","sort","test","run"],"札の枚数を数える 空 → 0枚"],[["reset","read","sort","count","test","run"],"札の枚数を数える 青札、赤札 → 2枚"]],[[["separate","run"],"数えた枚数 2枚"],[["mixed","run"],"数えた枚数 3枚"]],[[["test","run"],"作業全体 完了と報告"],[["whole","test","run"],"作業全体 未完了"],[["finish","test","run"],"読む・並べる・数える係 完了 → 完了 → 完了"]],[[["start","start","run"],"受付2番 作業中"],[["finish","run"],"受付1番 完了、受付2番 作業中"],[["next","run"],"受付2番 完了"]]];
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
