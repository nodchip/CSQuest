import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedInterruptHandling} from '../src/workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedInterruptHandling;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["必要な時刻や回数を、対象に合う共有の方法で記録する","後で記録を安全に読んで集計や画面の更新をする","合図を取りこぼさない方法と、同時に読む・書く時の約束"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["実行中の命令の外から、一定の条件で処理を呼ぶ","実行した命令に伴い、決めた処理へ移る場合がある","保存した状態と復帰方法は対象の設計に従う。後で進める処理も区別する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge"]),false);
 assert.equal(visible(["workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedInterruptHandling).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
