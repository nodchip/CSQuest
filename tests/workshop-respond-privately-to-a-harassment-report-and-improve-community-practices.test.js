import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {moderateHarborNoticeCommunity} from '../src/workshop-respond-privately-to-a-harassment-report-and-improve-community-practices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=moderateHarborNoticeCommunity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["表示を隠す、受け取りを止める、非公開で報告できる","必要な内容だけを見て、規則と記録に沿って対応する","対応を説明し、誤りがあったときは別の係が確認できる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["分かりやすい行動基準と初めての質問への案内","報告できるかと対応までの時間","繰返しや離脱、報告を控えた人の理由、受けた支援"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-respond-privately-to-a-harassment-report-and-improve-community-practices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route"]),false);
 assert.equal(visible(["workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(moderateHarborNoticeCommunity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-respond-privately-to-a-harassment-report-and-improve-community-practices";
 const trials=[[[["run"],"まだ旅人に見える"],[["display:hide","run"],"旅人の手元で隠れた"],[["report:private","run"],"相談の控えを開ける人 担当の係だけ"]],[[["run"],"相談便を何通受け取ったか"],[["desk:support","run"],"初めての質問を送る場所が分かる"],[["wish:appeal","run"],"別の係に見直しを頼める"],[["wish:tally","run"],"相談できなかった人の話は別に聞く"]]];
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
