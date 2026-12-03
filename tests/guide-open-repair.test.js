import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideOpenRepairTrials} from '../src/guide-open-repair.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideOpenRepairTrials;
 assert.equal(trials.freedoms.run([0]).ok,false);
 assert.equal(trials.definition.run([1]).ok,false);
 assert.equal(trials.library.run([2]).plot.rows.length,3);
 assert.match(trials.network.run([0]).lines[0],/13節/);
 assert.equal(trials.repair.run([2]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-open-repair';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-42')?.available.includes(id)??false;
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy"]),false);
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy","guide-license-choices"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideOpenRepairTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-open-repair";
 const trials=[[[["run"],"直したものを作る 許しがない"],[["rule:borrow","run"],"直したものを作る できる"],[["rule:share","run"],"写しを人に渡す できる"]],[[["run"],"代金を受ける職人 使える"],[["condition:town","run"],"隣町の係 使えない"],[["condition:sale","run"],"代金を受ける職人 使えない"]],[[["run"],"針を取り替えられない"],[["rule:replace","run"],"別の工房でも札を読める"],[["rule:copy","run"],"札が渡っていない"]],[[["run"],"返事だけ。仕組みは読めない"],[["arrival:record","run"],"使っている版の直した仕組み"],[["arrival:original","run"],"使っている版の変更は読めない"]],[[["run"],"誰が読むか分からない"],[["process:review","run"],"試した結果、採る理由が分かる"],[["process:inspect","run"],"提案した人は結果を知らない"]],[[["run"],"部品がない"],[["kit:parts","run"],"針を替えられる"],[["kit:workbench","run"],"試しの机で確かめられる"]]];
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
