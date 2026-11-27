import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyObjectRequestsTrials} from '../src/valley-object-requests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyObjectRequestsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[1,2,3],2,0]);
 assert.deepEqual(trials.query.run([1,2,3]).plot.rows.map(row=>row[1]),['アリ。所属先の名前は星の隊','ルナ。所属先の欄は null','ルナ。所属先の欄は返らない']);
 assert.match(trials.query.run([0]).lines[0],/中の項目を１つ以上/);
 assert.equal(trials.query.run([3,1,2]).ok,true);
 assert.deepEqual(trials.ids.run([2]).plot.rows.map(row=>row[1]),['冒険者を指定する番号が必要','この例の台帳に該当する人がいない','アリ。所属先の欄は返らない']);
 assert.match(trials.reflect.run([0]).lines[0],/型で指定できること/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-object-requests';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='model-views')?.available.includes(id)??false;
 assert.equal(visible(["valley-graph-supplies"]),false);
 assert.equal(visible(["valley-spreadsheet-supplies"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyObjectRequestsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
