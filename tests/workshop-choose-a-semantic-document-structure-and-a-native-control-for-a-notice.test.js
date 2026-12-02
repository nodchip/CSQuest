import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {webStandardsAndDocumentMeaning} from '../src/workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webStandardsAndDocumentMeaning;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["段落から独立した文書の構造と見出しの順","見た目は変わる。文書の見出しの意味は付かない","何を開くかを、誰でも見つけられる形で伝える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["順に移動し、EnterやSpaceなど決まった操作で動く","名前、役割、開いたか閉じたかが分かる","現在の場所と、出てきた情報を見つけられる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reuse-a-web-component-with-two-timetable-api-responses"]),false);
 assert.equal(visible(["workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webStandardsAndDocumentMeaning).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice";
 const trials=[[[["scan","run"],"読み取った見出し なし"],[["mark","scan","run"],"読み取った見出し 港の案内、出航の時刻"],[["label","scan","run"],"操作の名前 港の詳しい時刻を開く"]],[[["toggle"],"東の船は09:10"],[["toggle"],"時刻の札を閉じた"]]];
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
