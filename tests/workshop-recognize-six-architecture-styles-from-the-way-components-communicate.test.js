import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recognizeStandardArchitectureStyles} from '../src/workshop-recognize-six-architecture-styles-from-the-way-components-communicate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recognizeStandardArchitectureStyles;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["層構造","パイプとフィルター","MVC"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["共有の記録と利用する端末","資源の名前、表現、同じ方法の意味","データの責任、障害時の動作、相互の契約"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recognize-six-architecture-styles-from-the-way-components-communicate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-model-two-lantern-stores-with-independent-state-and-checked-operations"]),false);
 assert.equal(visible(["workshop-send-gate-closure-events-to-independent-subscribers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(recognizeStandardArchitectureStyles).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-recognize-six-architecture-styles-from-the-way-components-communicate";
 const trials=[[[["run"],"各係を順に渡って、席を一つ受け付けた"],[["plan:extracts","run"],"東二件と西一件をまとめた"],[["plan:views","run"],"窓口と広場で見られた"]],[[["run"],"旅人の台は返事を受け取り"],[["plan:resources","run"],"出発時刻と空きだけを受け取った"],[["plan:services","run"],"席を受け付けて控えに残せた"]]];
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
