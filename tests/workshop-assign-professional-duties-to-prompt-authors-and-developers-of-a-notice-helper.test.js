import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assignAiProfessionalDuties} from '../src/workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assignAiProfessionalDuties;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["目的を指示し、使ってよい資料から必要な情報だけ選ぶ","何が送られ保存されるか検査し、利用範囲や制限、相談経路を設ける","誤りと損害を予測し、発見した問題を知らせ、公開前に修正を確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["資料の範囲と未確認の場合の扱いを明確にし、原本を調べる","条件別に同じ事象を試して、不確かさの扱いと公開条件を見直す","安全を確認するまで該当の使い方を減らし、説明・報告を受ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control"]),false);
 assert.equal(visible(["workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(assignAiProfessionalDuties).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper";
 const trials=[[[["run"],"使ってよい原簿と、頼んだ条件を確かめる"],[["role:makers","run"],"送った内容が残る範囲を調べる"],[["role:release","run"],"原簿に沿ったか係へ確認する"],[["issue:public","run"],"該当の知らせを止め、確認のあとに出し直す"]],[[["run"],"同じ間違いが出るかまだ分からない"],[["review:both","run"],"朝の鐘に直し、原因を元の帳面と照合"],[["review:hold","run"],"確認できるまで留めた"]]];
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
