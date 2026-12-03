import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAttestationAndTrustedBoot} from '../src/workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=buildAttestationAndTrustedBoot;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["信頼を設定した製造元または作成環境が署名したか","受け取った部品と証明が同じ対象を指すか","許可した環境、入力、予定した版に合うか","実際に必要な条件で試した結果があるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["保護された信頼の基点から次の部品を確認し、検査に失敗すれば所定の復旧へ","開封や改変に備え、秘密鍵を扱う範囲と権限を限る","設備ごと分ける場合と管理を共用する場合で、どこまで土台が共通かを調べる。管理を共用して仕事を分ける場合、貸す側の土台を使うことが多い"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions"]),false);
 assert.equal(visible(["workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(buildAttestationAndTrustedBoot).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain";
 const trials=[[[["run"],"同じ部品を試した控えを読める"],[["part:mismatch","run"],"手紙にある印と、届いた部品の印が違う"],[["part:unknown","run"],"頼んだ工房の控えではない"],[["part:untested","run"],"試した証拠を追加で確かめる"],[["part:earlier","run"],"注文とは違う前の作り方"]],[[["run"],"確認した次の台へ進む"],[["check:wrong","run"],"確認した予備の台に切り替える"],[["room:away","run"],"元の台を他の仕事と共用しない"]]];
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
