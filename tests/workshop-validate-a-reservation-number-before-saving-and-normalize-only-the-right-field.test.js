import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeInputPolicy} from '../src/workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeInputPolicy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["両端とも許す","許す範囲や型ではない","機械間の受け取りは数値型だけ。この欄は勝手に変換しない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["前後の空白を省くと定義し、整えた結果を検証","受け取ったバイト列で照合","正当な名前の記号を保ち、本文の構造とは分けて表示"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed"]),false);
 assert.equal(visible(["workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(safeInputPolicy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field";
 const trials=[[[["run"],"名簿に今回足した人数 1"],[["request:eight","run"],"名簿に今回足した人数 8"],[["request:zero","run"],"範囲から外れた"],[["request:nine","run"],"範囲から外れた"],[["request:decimal","run"],"整数として受け取れない"],[["request:text","run"],"整数として受け取れない"]],[[["run"],"前後の空白も連絡先として扱われる"],[["rule:trim","run"],"空白を除いてから確かめた"],[["field:name","rule:keep","run"],"名前の中に書いた印は残った"],[["field:sealed","rule:trim","run"],"届いた時の控えと内容が一致しない"],[["rule:keep","run"],"一字ずつ照合できた"]]];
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
