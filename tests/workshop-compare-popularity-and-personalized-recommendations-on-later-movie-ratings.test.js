import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRecommendationAudit} from '../src/workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRecommendationAudit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.rank.run([trials.rank.answer].flat()).plot.rows.map(r=>r[2]),["新しい利用者にも候補が出るが、その人の好みは使わない","先に評価された作品が少ないと手掛かりが足りない"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[2]),["886本分のうち29","886本分のうち22"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[2]),["初めて来る人の候補を別に評価","新作や少数の人が好む作品の出方を別に調査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-specialists-with-a-gate-and-check-its-routing"]),false);
 assert.equal(visible(["workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRecommendationAudit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings";
 const trials=[[[["run"],"最初に渡す演目 小舟の歌"],[["order:personal","run"],"最初に渡す演目 峠の鈴"],[["watch:boat","run"],"最初に渡す演目 雨明かりの劇"],[["watch:none","run"],"前の感想がないので人気順"]],[[["run"],"帳面にある感想 86220"],[["role:after","run"],"帳面にある感想 14616"]],[[["run"],"一つ以上見つけた人 8／26"],[["limit:ten","run"],"前に出した札であとから好きと答えた演目 29／886"],[["order:personal","run"],"前に出した札であとから好きと答えた演目 22／886"],[["limit:twenty","run"],"一つ以上見つけた人 10／26"],[["order:popular","run"],"一つ以上見つけた人 12／26"]]];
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
