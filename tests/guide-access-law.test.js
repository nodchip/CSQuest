import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAccessLawTrials} from '../src/guide-access-law.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAccessLawTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0,2]);
 assert.equal(trials.judge.run([1]).ok,false);
 assert.match(trials.judge.run([0]).lines[0],/一つの解釈/);
 assert.equal(trials.purpose.run([1]).plot.rows.length,3);
 assert.match(trials.purpose.run([1]).lines[0],/倫理・組織の規則/);
 assert.match(trials.different.run([2]).lines[0],/本人がそれを知っている/);
 assert.match(trials.policy.run([0]).lines[0],/利用の許可そのもの/);
 assert.match(trials.policy.run([1]).lines[0],/事前に同意/);
 assert.equal(trials.proposals.run([0]).plot.rows.length,3);
 assert.match(trials.decision.run([2]).lines[0],/次の規則がもたらす/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-access-law';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-64')?.available.includes(id)??false;
 assert.equal(visible(["guide-service-continuity"]),false);
 assert.equal(visible(["guide-service-continuity","guide-incident-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAccessLawTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-access-law";
 const trials=[[[["run"],"荷を渡すための依頼"],[["reason:private","run"],"私用で使ってよい約束はない"],[["ledger:outside","reason:work","run"],"担当ではないので窓口は渡さない"]],[[["run"],"仕事の外に渡ったか、まだ調べていない"],[["plan:review","run"],"仕事と違う用途だったと分かった"]],[[["run"],"この町の約束で必要な事情の一部が分かった"],[["rule:intent","run"],"この町で確かめる条件が足りない"],[["report:intent","run"],"この町の約束で必要な事情の一部が分かった"]],[[["run"],"許された見本の確認だけを行う"],[["scope:private","run"],"工房からの許可を確かめる"],[["scope:trial","signal:courts","run"],"工房からの許可を確かめる"]],[[["run"],"誰のどの仕事まで許されるかが決まらない"],[["rule:scope","run"],"当番が仕事を続けられる"],[["person:other","run"],"頼まれていない帳面は渡さない"]],[[["run"],"今の約束と案のどちらか分からない"],[["record:separate","run"],"今守ることと、意見を伝えられる案を読める"]]];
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
