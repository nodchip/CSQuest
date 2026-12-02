import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {protectPocketLocation} from '../src/workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=protectPocketLocation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["この操作中に必要な粗い位置だけ","位置の許可なしで同じ港一覧","一時的な位置を破棄。経路の原本は公開情報"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["端末・送信・分析の各欄に集める理由と削除条件があるか","保存期間と共有先を決め、実際の削除・権限を記録する","本人の問い合わせや訂正・削除の申出を受ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report"]),false);
 assert.equal(visible(["workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(protectPocketLocation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route";
 const trials=[[[["near","deny","manual","run"],"札が覚えている居場所 なし"],[["near","allow","run"],"札が覚えている居場所 灯台の近く"],[["close","run"],"札を閉じ、辺りの目印を消した"]],[[["finish","inspect","run"],"1枚の写しが係の帳面に残っている"],[["stop","use","run"],"係の帳面には何も送らなかった"],[["visitor","run"],"案内を読む係には帳面の写しを消す役目がない"],[["keeper","finish","inspect","run"],"係の帳面にも写しはない"]]];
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
