import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {modularAnswers,modularPractice,wheelPosition,replayModuloWheel} from '../src/endgame-modulo-wheel.js';
const comparison=['step:-2','step:4','position:2','step:8','step:4','position:2'];
test('８歩進むと３、２歩戻っても３',()=>{assert.equal(wheelPosition(8),3);assert.equal(wheelPosition(-2),3);assert.equal(replayModuloWheel('positive',['step:8','position:3']).done,true);assert.equal(replayModuloWheel('negative',['step:-2','position:3']).done,true);});
test('負の値も０〜４に正規化する',()=>{for(const [x,r] of [[-11,4],[-10,0],[-8,2],[-5,0],[-2,3],[-1,4],[0,0],[4,4],[5,0],[8,3]])assert.equal(wheelPosition(x),r);});
test('−２＋４と８＋４はどちらも位置２',()=>{const h=comparison,p=replayModuloWheel('compare',JSON.parse(JSON.stringify(h)));assert.deepEqual(p.results.map(x=>[x.total,x.position]),[[2,2],[12,2]]);assert.equal(replayModuloWheel('compare',[...h,'answer:different']),null);assert.equal(replayModuloWheel('compare',[...h,'reset']),null);assert.equal(replayModuloWheel('compare',[...h,'answer:same']).practiceStep,0);});
test('誤った歩数・位置・早い確定とリセットを検査',()=>{assert.equal(replayModuloWheel('negative',['step:8']),null);assert.equal(replayModuloWheel('negative',['position:3']),null);assert.equal(replayModuloWheel('negative',['step:-2','position:-2']),null);assert.equal(replayModuloWheel('negative',['step:-2','reset']).position,0);assert.equal(replayModuloWheel('positive',{}),null);});

test('複数の法で負の整数を含む剰余を求める',()=>{
 for(const modulus of [5,6,7]){
  for(let value=-100;value<=100;value++){
   assert.equal(wheelPosition(value,modulus),value-Math.floor(value/modulus)*modulus);
  }
 }
});

test('減算・乗算・累乗・逆元・除算と解の個数を検証する',()=>{
 assert.deepEqual(modularPractice.map(modularAnswers),[[5],[2],[4],[3],[6],[],[2,5]]);
 assert.deepEqual(modularAnswers({factor:5,target:1,modulus:6}),[5]);
 const history=[...comparison,'answer:same']; // Also the final history of a save from the original quest.
 for(const [answer,wrong] of [['5','-2'],['2','5'],['4','2'],['3','none'],['6','3'],['none','1'],['2,5','2']]){
  assert.equal(replayModuloWheel('compare',history).done,false);
  assert.equal(replayModuloWheel('compare',[...history,`practice:${wrong}`]),null);
  history.push(`practice:${answer}`);
 }
 assert.equal(replayModuloWheel('compare',JSON.parse(JSON.stringify(history))).done,true);
 assert.equal(replayModuloWheel('compare',[...history,'practice:5']),null);
});
