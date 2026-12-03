import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAccessibleServicesTrials} from '../src/guide-accessible-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAccessibleServicesTrials;
 assert.deepEqual(trials.contrast.run([0]).plot.rows.map(row=>row[2]),['4.4781 : 1','4.5422 : 1']);
 assert.equal(trials.contrast.run([1]).ok,false);
 assert.equal(trials.interactions.run([1]).ok,false);
 assert.match(trials.laws.run([0]).lines[0],/適用条件/);
 assert.equal(trials.team.run([2]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-accessible-services';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-36')?.available.includes(id)??false;
 assert.equal(visible(["guide-river-observations","guide-context-directions"]),false);
 assert.equal(visible(["guide-river-observations","guide-context-directions","guide-notice-exposure"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAccessibleServicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-accessible-services";
 const trials=[[[["run"],"次の説明が札の外に隠れた"],[["visitor:keys","run"],"「申し込む」にたどり着けない"],[["visitor:audio","run"],"申し込みが済んだか聞こえない"],[["visitor:newWords","run"],"言い回しで止まった"]],[[["run"],"4.4781"],[["ink:dark","run"],"4.5422"],[["ink:old","letters:large","run"],"目安を満たした"],[["ink:soft","run"],"目安に届かなかった"]],[[["run"],"最後の行まで読めた"],[["visitor:keys","run"],"「申し込む」にたどり着けない"],[["change:keys","run"],"申し込みの札にたどり着けた"],[["change:audio","visitor:audio","run"],"申し込みが済んだと聞こえた"],[["change:newWords","visitor:newWords","run"],"身近な言葉で手順が分かった"]],[[["run"],"この手引きには書かれていない"],[["book:ordinance","run"],"東の市で公の受付が備える範囲"],[["town:west","run"],"西の市で公の受付が備える範囲"]],[[["run"],"届かない"],[["invitation:letter","run"],"提案した人にはまだ分からない"],[["invitation:follow","run"],"返事を受け取り、試して確かめられた"]],[[["visit:cannot","run"],"札以外の連絡先が見つからない"],[["desk:help","run"],"別の受付がない"],[["desk:route","run"],"受付まで進める"],[["visit:read","run"],"受付まで進める"]]];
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
