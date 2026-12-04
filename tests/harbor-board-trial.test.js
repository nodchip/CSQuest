import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runHarborBoardTrial,runHarborFormatTrial} from '../src/harbor-board-trial.js';

test('all formatter and dispatch plans either match the specification or remain unverified',()=>{
 for(const [count,run,success] of [[6,runHarborFormatTrial,21],[4,runHarborBoardTrial,5]]){
  for(let mask=0;mask<2**count;mask++){
   const choice=Array.from({length:count},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(choice).ok,mask===success,mask);
  }
 }
});

test('the formatter exposes a wrong locale, rounding or a missing numeric argument',()=>{
 assert.match(runHarborFormatTrial([0,2,4]).lines[0],/「1\.234,50 kg」と表示されました/);
 assert.match(runHarborFormatTrial([1,2,4]).lines[0],/今は「1,234\.50 kg」と出ています/);
 assert.match(runHarborFormatTrial([0,3,4]).lines[2],/今は「17 kg」と出ています/);
 assert.match(runHarborFormatTrial([0,2,5]).lines[0],/量った重さを渡していない/);
});

test('the dispatcher calls registered callbacks in event order and skips missing handlers',()=>{
 assert.deepEqual(runHarborBoardTrial([0,2]).lines,[
  '到着の通知が先に届く場合。 到着の通知が届き、到着欄に書き込まれました。 出発の通知が届き、出発欄に書き込まれました。',
  '出発の通知が先に届く場合。 出発の通知が届き、出発欄に書き込まれました。 到着の通知が届き、到着欄に書き込まれました。',
 ]);
 assert.match(runHarborBoardTrial([0]).lines[1],/出発の通知が届きましたが、どの欄にも書き込まれませんでした/);
 assert.match(runHarborBoardTrial([1,3]).lines[0],/到着の通知が届き、まちがって出発欄に書き込まれました/);
});

test('the port groups cover all choices and the player-facing wording uses one vocabulary',()=>{
 const quest=newEntrances['harbor-board-tools'];
 for(const {choiceGroups,choices,answer} of quest.scenarios.filter(stage=>stage.choiceGroups)){
  assert.deepEqual(choiceGroups.flatMap(group=>group.indices),choices.map((_,i)=>i));
  for(const {indices} of choiceGroups)assert.equal(answer.filter(i=>indices.includes(i)).length,1);
 }
 const text=[JSON.stringify(quest),...runHarborFormatTrial([0,2,5]).lines,...runHarborFormatTrial([1,2,4]).lines].join('\n');
 assert.doesNotMatch(text,/[０-９Ａ-Ｚａ-ｚ]|。。|期待は|NaN|端数|測った|通知 →/);
});

test('selecting and diagnosing the tools are graded separately and incomplete plans restore',()=>{
 const id='harbor-board-tools',answers=[[0],[0,2,4],[1],[0,2],[2],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[1,2,4]),false);
 assert.equal(checkNewEntrance(id,3,[1,3]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,3)},{[id]:[0]}),true);
});
