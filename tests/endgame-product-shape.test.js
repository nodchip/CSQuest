import assert from 'node:assert/strict';
import test from 'node:test';
import {productShape,productShapeCases,replayProductShape} from '../src/endgame-product-shape.js';
import {multiplyMatrices} from '../src/matrix-product.js';

test('the shape rule agrees with actual products across 625 pairs of small matrices',()=>{
  const matrix=(rows,cols)=>Array.from({length:rows},()=>Array(cols).fill(1));
  for(let m=1;m<=5;m++)for(let n=1;n<=5;n++)for(let p=1;p<=5;p++)for(let q=1;q<=5;q++){
    const result=multiplyMatrices(matrix(m,n),matrix(p,q));
    assert.equal(productShape({left:[m,n],right:[p,q]}),result?`${result.length}x${result[0].length}`:'none');
  }
});

test('each exercise requires choosing the inner dimensions and then the result shape',()=>{
  const expected=['2x4','none','none','4x5','1x1','4x4'];
  assert.deepEqual(productShapeCases.map(productShape),expected);
  assert.ok(productShapeCases.every((task,i)=>expected[i]==='none'||task.options.includes(expected[i])));
  const compare='dimensions:left-columns-right-rows';
  assert.deepEqual(replayProductShape([compare]),{scene:0,phase:'shape',done:false});
  assert.equal(replayProductShape(['shape:2x4']),null);
  assert.equal(replayProductShape(['dimensions:left-rows-right-columns']),null);
  assert.equal(replayProductShape([compare,'shape:2x3']),null);
  const actions=expected.flatMap(shape=>[compare,`shape:${shape}`]);
  assert.deepEqual(replayProductShape(actions),{scene:6,phase:'dimensions',done:true});
  assert.equal(replayProductShape([...actions,compare]),null);
});
