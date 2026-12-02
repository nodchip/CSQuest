import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileLanguagesAndToolchains} from '../src/workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileLanguagesAndToolchains;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["固定の入力で返す時刻と、空の結果を検査","Kotlin や Swift の見本で使う道具の窓口と、画面が隠れたり戻ったりしたときの動きを確認する","対象OSのバージョンでビルドし、試験できる構成を用意"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["画面の大きさやOS版、設定の組合せを繰り返す","実際のセンサーの変動、電力や動作、使う人の操作を確認","動いた記録、途中で止めて調べた結果、試験の記録を、条件とともに残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work"]),false);
 assert.equal(visible(["workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileLanguagesAndToolchains).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app";
 const trials=[[[["try","run"],"次の便 09:10"],[["late","try","run"],"次の便 もう便がない"],[["old","early","try","run"],"札の表示 古い札には新しい仕掛けの受け口がない"],[["fallback","try","run"],"札の表示 古い札でも時刻を読めた"]],[[["try","run"],"読める文字 案内の端が切れる"],[["wrap","try","run"],"読める文字 最後まで読める"],[["actual","try","run"],"確かめた条件 持ち歩く札、揺れと電池を調べる"]]];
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
