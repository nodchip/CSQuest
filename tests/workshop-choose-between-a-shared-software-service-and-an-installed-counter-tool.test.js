import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {saasAndLocalSoftware} from '../src/workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=saasAndLocalSoftware;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["提供者が本体を稼働・更新する。両窓口とも通信で同じ台帳を使う","各窓口が本体と資料を保持する。この例では自動同期しない","どちらの方式でも誰が記録を見るかを決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["オフラインの写しは契約にない","通信がなくても保存した記録を開ける。更新は自分で行う","オフライン、データの持出し、更新と料金の条件が違う場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services"]),false);
 assert.equal(visible(["workshop-reuse-a-web-component-with-two-timetable-api-responses"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(saasAndLocalSoftware).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool";
 const trials=[[[["reserve","read","run"],"西の窓口 空き1席、今の台帳"],[["local","read","run"],"西の窓口 空き2席、前の控え"],[["copy","read","run"],"西の窓口 空き1席、取り直した控え"]],[[["disconnect","read","run"],"西の窓口 台帳を開けない"],[["local","read","run"],"西の窓口 空き2席、前の控え"],[["connect","copy","read","run"],"西の窓口 空き1席、取り直した控え"]]];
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
