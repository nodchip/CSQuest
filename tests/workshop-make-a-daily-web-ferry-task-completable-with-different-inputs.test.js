import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateInclusiveFerryWeb} from '../src/workshop-make-a-daily-web-ferry-task-completable-with-different-inputs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateInclusiveFerryWeb;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["意味の分かる名前と順序","便名、出航時刻を文字で読む","戻って探し直せる操作"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["ラベルが折り返し、縦に順に読める","焦点が見え、名前が分かり、選び直せる","何を待っているか分かり、取得できないとき別の手段がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-daily-web-ferry-task-completable-with-different-inputs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route"]),false);
 assert.equal(visible(["workshop-keep-public-route-notices-readable-without-personal-tracking"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateInclusiveFerryWeb).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-a-daily-web-ferry-task-completable-with-different-inputs";
 const trials=[[[["west","first","confirm","run"],"確かめた時刻 09:35"],[["back","east","later","confirm","run"],"確かめた時刻 12:15"]],[[["slow","request","beat","run"],"1拍待った。時刻はまだ出ていない"],[["beat","beat","run"],"携帯札に西の朝の便が届いた"],[["broken","request","beat","beat","beat","run"],"返事 受け取れなかった"],[["paper","run"],"出航の時刻 09:35"]]];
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
