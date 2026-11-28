import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternPartialOrderCases} from '../src/workshop-protect-the-cleared-path-without-ordering-every-job.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternPartialOrderCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.precedence.run([trials.precedence.answer].flat()).plot.rows.map(r=>r[1]),["飾るHより前","飾るHより前","点灯Sより前"]);
 assert.deepEqual(trials.threat.run([trials.threat.answer].flat()).plot.rows.map(r=>r[1]),["Pが通れる道を作り、Hがそれを必要とする","Tが通路に布を置くと、Hまで条件を保てない","TはPより前か、Hより後にできる"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[1]),["決めた順にR、P、H、Sを実行","RとPがどちらもHより先で、HがSより先","因果リンクを壊すTがPとHの間に割り込まない制約を含む"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-protect-the-cleared-path-without-ordering-every-job';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-plan-the-same-delivery-before-moving"]),false);
 assert.equal(visible(["workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lanternPartialOrderCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
