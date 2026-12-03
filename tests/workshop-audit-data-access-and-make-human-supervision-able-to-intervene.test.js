import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {CouncilReleaseOversight} from '../src/workshop-audit-data-access-and-make-human-supervision-able-to-intervene.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CouncilReleaseOversight;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.exposure.run([trials.exposure.answer].flat()).plot.rows.map(r=>r[1]),["閲覧者と保存期限","項目の組み合わせで人が分かるか","元の資料に由来する出力が現れないか"]);
 assert.deepEqual(trials.intervene.run([trials.intervene.answer].flat()).plot.rows.map(r=>r[1]),["確定した順位を読むだけ","記録を読み、保留・変更・停止できる"]);
 assert.deepEqual(trials.report.run([trials.report.answer].flat()).plot.rows.map(r=>r[1]),["人が根拠と本人の申し出で判断を見直す","共有を止め、限られた担当者で影響を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-audit-data-access-and-make-human-supervision-able-to-intervene';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone"]),false);
 assert.equal(visible(["workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CouncilReleaseOversight).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-audit-data-access-and-make-human-supervision-able-to-intervene";
 const trials=[[[["run"],"案内を開ける人 係"],[["actor:public","run"],"相談の内容が控えに残るか 含まれる場合がある"],[["ledger:routes","run"],"相談の帳面は使っていない"]],[[["run"],"誤案内が広間に出たか 一度出た"],[["response:modify","run"],"止めた理由と原簿の時刻"],[["timing:before","response:see","run"],"誤案内が広間に出たか 一度出た"],[["response:modify","run"],"誤案内が広間に出たか 出なかった"]],[[["run"],"案内の文だけを確認した"],[["record:decision","run"],"止めた理由を確認した"],[["record:source","run"],"同じ版を開き、道が閉じた時刻を確認した"]]];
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
