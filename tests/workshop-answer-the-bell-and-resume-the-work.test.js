import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bellAndResumeWork} from '../src/workshop-answer-the-bell-and-resume-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bellAndResumeWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.notice.run([trials.notice.answer].flat()).plot.rows.map(r=>r[2]),["読み取る頻度と、見落とさない方法","通知を許可し、対応する処理を用意","通知の回数と、返事の遅れの条件"]);
 assert.deepEqual(trials.resume.run([trials.resume.answer].flat()).plot.rows.map(r=>r[2]),["sepcに再開に使う番地、scauseに理由","状態を読み、必要なら装置側の要因に応答する","再開するPCや権限・割込みの状態"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["待ち時間0の問い合わせは258","2、5、7を足す","待ちを解除する返す答え0","返す答え258"]);
 assert.deepEqual(trials.separate.run([trials.separate.answer].flat()).plot.rows.map(r=>r[2]),["読み出した値、書き込む指示","どの装置で何が起きたかを調べる","通知と、結果が読める条件を区別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-answer-the-bell-and-resume-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-loop-for-tiles-and-letters"]),false);
 assert.equal(visible(["workshop-keep-the-way-back-from-two-calls"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(bellAndResumeWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-answer-the-bell-and-resume-the-work";
 const trials=[[[["run"],"窓口に手を取られた回数 4"],[["plan:bell","run"],"窓口に手を取られた回数 1"],[["load:crowd","run"],"窓口へ応じる時刻 2、3、5、6刻"],[["plan:batch","run"],"窓口へ応じる時刻 3、6刻"]],[[["bell","cargo","back","run"],"いまいる棚 8番、作業皿の数 2"],[["reset","bell","keep","cargo","restore","back","run"],"いまいる棚 8番、作業皿の数 14"]],[[["check","run"],"受け取った知らせ 知らせは届いていない"],[["sum","signal","check","run"],"知らせを受け取った、手元の札を足した数 14"],[["check","run"],"受け取った知らせ 知らせは届いていない"]],[[["run"],"知らせだけ受け取った"],[["what:early","run"],"札を渡せる状態になっていない"],[["what:result","run"],"札に赤い印と書いてあった"]]];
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
