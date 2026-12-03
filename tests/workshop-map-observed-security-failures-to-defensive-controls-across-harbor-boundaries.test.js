import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborSecurityDomains} from '../src/workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborSecurityDomains;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正しい相手を既知の経路で確認。不要な要求は保留","送り手、内容の機密性や完全性を別の根拠で確認","可用性の問題。詰まった場所と代替経路を調べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["正規の交換部品か、保管庫を開けた権限と記録を確認","文字と命令、演算と領域、更新の認可を受ける側で分ける","使う版と成果物の来歴を、信頼する情報で検証する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk"]),false);
 assert.equal(visible(["workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborSecurityDomains).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries";
 const trials=[[[["run"],"前から知る窓口に連絡"],[["layer:contents","run"],"別に残った控えで照らし合わせる"],[["layer:delay","run"],"別の掲示を用意する"]],[[["run"],"開けた当番の名前を点検"],[["guard:entry","run"],"帳面を変える指示とは別に扱う"],[["guard:source","run"],"届いた品を指す印が一致するか"]]];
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
