import test from 'node:test';
import assert from 'node:assert/strict';
import {InterpretableNoticeRules} from '../src/workshop-trace-a-readable-model-and-find-what-it-cannot-see.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=InterpretableNoticeRules;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[2]),["あれば設備係、なければ２へ","はいなら門番、いいえなら案内係","結論を保留して手で確認"]);
 assert.deepEqual(trials.representation.run([trials.representation.answer].flat()).plot.rows.map(r=>r[2]),["否定がどの対象にかかるか","語の役割や並び"]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[2]),["送り先・条件ごとの誤りと費用","確認前に共有する範囲"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-a-readable-model-and-find-what-it-cannot-see';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-learning-style-and-tell-ai-from-deep-learning"]),false);
 assert.equal(visible(["workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(InterpretableNoticeRules).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
