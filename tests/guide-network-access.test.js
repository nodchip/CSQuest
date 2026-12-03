import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideNetworkAccessTrials,accessEstimates} from '../src/guide-network-access.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideNetworkAccessTrials;
 assert.deepEqual(accessEstimates.map(({urban,rural})=>urban-rural),[27,25,6]);
 assert.deepEqual(trials.use.run([0]).plot.rows[0].slice(1),['82％','56％','26']);
 assert.match(newEntrances['guide-network-access'].lesson,/85％.*58％.*27ポイント/);
 assert.equal(trials.use.run([1]).ok,false);
 assert.equal(trials.control.run([0]).plot.rows.length,3);
 assert.equal(trials.resilience.run([2]).ok,false);
 assert.match(trials.rights.run([2]).lines[0],/意見を届けられない/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-network-access';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-38')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services","guide-civic-review"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideNetworkAccessTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('案内を組み替えると調査結果と進行が変わる',()=>{
 const id="guide-network-access";
 const expected=[
  [
   [["run"],"控えに載った町の割合 82％、控えに載った村の割合 56％、町から村を引いた差 26ポイント"],
   [["sample:winter","run"],"町から村を引いた差 27ポイント"],
   [["sample:ferry","run"],"町から村を引いた差 6ポイント"],
  ],
  [
   [["run"],"相談を申し込めた人 エダ、申し込めなかった人 シキ・ナズ・カノ"],
   [["scheme:help","run"],"相談を申し込めた人 エダ・シキ・ナズ、申し込めなかった人 カノ"],
   [["scheme:full","run"],"相談を申し込めた人 エダ・シキ・ナズ・カノ、申し込めなかった人 なし"],
  ],
  [
   [["run"],"学び舎に申し込むエダとナズ 1人、支援の窓口に相談するシキ 窓口へ行けなかった"],
   [["scheme:help","run"],"学び舎に申し込むエダとナズ 2人、支援の窓口に相談するシキ 届いた"],
   [["scheme:full","run"],"町へ意見を託すカノ 託せた"],
  ],
  [
   [["run"],"遠くから使う写し台を貸す 貸し台の工房、実際にある相談先 3か所"],
   [["organizers:bundled","run"],"遠くから使う写し台を貸す 伝令組合、実際にある相談先 1か所"],
  ],
  [
   [["run"],"別の伝令へ渡せた控え 0、町の木の掲示 閉鎖を読めない"],
   [["record:shared","run"],"別の伝令へ渡せた控え 4、町の木の掲示 閉鎖を読めない"],
   [["board:onsite","run"],"町の木の掲示 閉鎖を読める、町の窓口に来られない人への知らせ 別の伝令から届く"],
  ],
  [
   [["run"],"村で町の知らせを読む 読めない、村から町へ意見を届ける 届かない"],
   [["route:news","run"],"村で町の知らせを読む 読める、村から町へ意見を届ける 届かない"],
   [["route:reply","run"],"村で町の知らせを読む 読める、村から町へ意見を届ける 届けられる"],
  ],
  [
   [["run"],"町の知らせを読めた人 1人、事情に合わせて意見を送れた人 1人"],
   [["scheme:desk","run"],"町の知らせを読めた人 4人、事情に合わせて意見を送れた人 3人"],
   [["scheme:private","run"],"町の知らせを読めた人 4人、事情に合わせて意見を送れた人 4人、まだ意見を届けられない人 なし"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
