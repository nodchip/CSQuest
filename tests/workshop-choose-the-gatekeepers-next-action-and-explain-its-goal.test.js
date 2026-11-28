import test from 'node:test';
import assert from 'node:assert/strict';
import {agentPolicyAndReasoningCases} from '../src/workshop-choose-the-gatekeepers-next-action-and-explain-its-goal.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=agentPolicyAndReasoningCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.interaction.run([trials.interaction.answer].flat()).plot.rows.map(r=>r[2]),["灯りをつける","行ける道の候補を考えて曲がる","外の状況を見て自分で行動しない"]);
 assert.deepEqual(trials.policies.run([trials.policies.answer].flat()).plot.rows.map(r=>r[1]),["笛が聞こえたらその場を離れる","宿へ届く道を一つ探す","時間と負担に点をつけ、道の良さを比べる"]);
 assert.deepEqual(trials.rational.run([trials.rational.answer].flat()).plot.rows.map(r=>r[2]),["期待時間は6分","期待時間は7分","人の次の選択をまねるなら道路が多い"]);
 assert.deepEqual(trials.uncertain.run([trials.uncertain.answer].flat()).plot.rows.map(r=>r[1]),["短い確認で運航を確かめてから出発","この模型では道路なら7分","与えられた確率分布では船を選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-gatekeepers-next-action-and-explain-its-goal';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-three-ai-research-examples-to-their-tasks"]),false);
 assert.equal(visible(["workshop-check-the-messenger-when-words-and-pictures-disagree"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(agentPolicyAndReasoningCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
