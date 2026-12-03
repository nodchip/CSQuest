import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assessGameCareerAccess} from '../src/workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assessGameCareerAccess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["外部から読める場所に必要な経験と待遇を示す","同じ短い課題を同じ基準で見て、必要に応じ提出方法を選べる","有給にし、時間や使う道具の条件を応募前に伝える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの段階で参加できなくなったか","学ぶ機会、担当者の支援、参加の条件が保てたか","次の職や訓練へ進む機会。少ない個人の情報を公表しない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase"]),false);
 assert.equal(visible(["workshop-review-character-agency-and-community-exclusion-in-a-new-game-story"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(assessGameCareerAccess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress";
 const trials=[[[["run"],"手当の条件も合って参加できる人 1"],[["reach:all","run"],"見本を出せる人 2"],[["method:both","run"],"見本を出せる人 4"],[["allow:paid","run"],"手当の条件も合って参加できる人 4"]],[[["run"],"どこで知らせを読めず、見本を出せなかったか"],[["time:working","run"],"担当の助けと学ぶ時間があったか"],[["time:after","run"],"次の仕事や練習に進む道があったか"]]];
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
