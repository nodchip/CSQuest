import test from 'node:test';
import assert from 'node:assert/strict';
import {letterRoomPhilosophyCases} from '../src/workshop-ask-what-it-means-for-the-letter-room-to-understand.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=letterRoomPhilosophyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.room.run([trials.room.answer].flat()).plot.rows.map(r=>r[1]),["規則に従って返答しても、係は印の意味を知らない","係だけで分からないなら、部屋全体でも分からないといえるかを問う","言葉と物の関係を、観測と行動を通じて得られるかを問う"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[1]),["前の返答をそのまま写すだけで対応できるか","ことばの案内を、違う場所や物に結び付けて使えるか","その能力の測定だけからは結論が出ない"]);
 assert.deepEqual(trials.goal.run([trials.goal.answer].flat()).plot.rows.map(r=>r[1]),["実際の判断者がどう区別するか","時間、費用、助けを必要とする人の条件","意味や経験をどう定義し、何が根拠になるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ask-what-it-means-for-the-letter-room-to-understand';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-leave-enough-room-for-the-little-cart-to-stop"]),false);
 assert.equal(visible(["workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(letterRoomPhilosophyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
