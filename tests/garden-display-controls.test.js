import test from 'node:test';
import assert from 'node:assert/strict';
import {
 assembleGardenPanel,commonDisplayModes,gardenDisplayTrials,moveGardenMarker,panelAnswer,
 simulateGardenRedraw,updateAnswer,videoPayloadGbps,
} from '../src/garden-display-controls.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';

const id='garden-display-controls';

test('案内板には位置、入力、絵と文字の更新が必要',()=>{
 const correct=assembleGardenPanel(panelAnswer);
 assert.equal(correct.ok,true);
 assert.deepEqual(correct.plot,{interactive:true,canvas:true,labeled:true,frozen:false});
 assert.match(correct.lines[3],/3 番目/);
 assert.equal(assembleGardenPanel([0,1,2,4]).plot.interactive,false);
 assert.equal(assembleGardenPanel([0,1,2,3]).plot.labeled,false);
 assert.equal(assembleGardenPanel([...panelAnswer,5]).ok,false);
 assert.equal(assembleGardenPanel([...panelAnswer,5]).plot.frozen,true);
});

test('ボタンは端から先に進めず、いつでも出発点へ戻せる',()=>{
 assert.equal(moveGardenMarker(0,'left'),0);
 assert.equal(moveGardenMarker(1,'left'),0);
 assert.equal(moveGardenMarker(1,'right'),2);
 assert.equal(moveGardenMarker(4,'right'),4);
 assert.equal(moveGardenMarker(4,'reset'),1);
 assert.equal(moveGardenMarker(2,null),2);
});

test('入力前に状態を更新した場合や、新しい絵を消した場合はやり直す',()=>{
 assert.equal(simulateGardenRedraw(updateAnswer).ok,true);
 assert.match(simulateGardenRedraw(updateAnswer).lines.at(-1),/記録 3 番目、図 3 番目、文字 3 番目/);
 const stale=simulateGardenRedraw([1,3,0,2]);
 assert.equal(stale.ok,false);
 assert.match(stale.lines.at(-1),/記録 2 番目、図 2 番目、文字 2 番目/);
 const erased=simulateGardenRedraw([3,1,2,0]);
 assert.equal(erased.ok,false);
 assert.match(erased.lines.at(-1),/灯が描かれていません/);
});

test('押された操作を受け取ったあとなら、古い絵の消去を位置の記録より先にできる',()=>{
 const selection=[3,0,1,2];
 const alternate=simulateGardenRedraw(selection);
 assert.equal(alternate.ok,true);
 assert.match(alternate.lines.at(-1),/記録 3 番目、図 3 番目、文字 3 番目/);
 assert.equal(checkNewEntrance(id,1,selection),true);
});

test('映像の画素量は軸、更新頻度、色ビット数で決まり、表示器と経路の両方を確認する',()=>{
 const fhd={width:1920,height:1080,refresh:60,bits:24};
 const uhd={width:3840,height:2160,refresh:60,bits:24};
 const fast={...uhd,refresh:120};
 assert.equal(videoPayloadGbps(fhd),2.985984);
 assert.equal(videoPayloadGbps(uhd),11.943936);
 assert.equal(videoPayloadGbps(fast),23.887872);
 assert.deepEqual(commonDisplayModes([fhd,uhd,fast],15,[fhd,uhd,fast]),[fhd,uhd]);
 assert.deepEqual(commonDisplayModes([fhd,uhd,fast],25,[fhd,uhd]),[fhd,uhd]);
 assert.deepEqual(commonDisplayModes([fhd,uhd,fast],10,[fhd,uhd]),[fhd]);
 assert.deepEqual(commonDisplayModes([uhd],10,[uhd]),[]);
 assert.deepEqual(commonDisplayModes([uhd],25,[{...uhd,bits:30}]),[]);
 assert.match(gardenDisplayTrials.rate.run([2]).lines[0],/23.89 目盛り/);
 assert.match(gardenDisplayTrials.edid.run([2]).lines[1],/共通の候補は 1920 × 1080・60 Hz/);
});

test('案内板の各段階では試した答えとゲームの進行判定が一致する',()=>{
 const quest=newEntrances[id];
 const runs=[assembleGardenPanel,simulateGardenRedraw,...Object.values(gardenDisplayTrials).map(trial=>trial.run)];
 assert.equal(quest.scenarios.length,7);
 for(const [index,run] of runs.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^git-display-/);
  for(const selection of [[],[0],[1],[2],[99],stage.answer,[...stage.answer,99],stage.answer.slice(0,-1)]){
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
});
