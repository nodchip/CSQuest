import assert from 'node:assert/strict';
import test from 'node:test';
import {angleInDegrees,lightAngleAnswer,lightAngleCases,replayLightAngle} from '../src/endgame-light-angle.js';

const expected=[
  [6,[9,5],'26.6'],[-2,[4,2],'135.0'],[0,[9,2],'90.0'],
  [18,[9,36],'0.0'],[-18,[9,36],'180.0'],[0,[0,14],'undefined'],
];

test('each angle exercise has a unique dot product and angle choice',()=>{
  assert.equal(lightAngleCases.length,expected.length);
  lightAngleCases.forEach((scene,i)=>{
    const [dot,squaredLengths,angle]=expected[i];
    assert.deepEqual(lightAngleAnswer(scene),{dot,squaredLengths,angle});
    assert.equal(scene.dots.filter(choice=>choice===dot).length,1);
    assert.equal(scene.lengths.filter(choice=>choice===squaredLengths.join(',')).length,1);
    assert.equal(scene.angles.filter(choice=>choice===angle).length,1);
  });
});

test('vector angles are invariant to positive rescaling and undefined at zero',()=>{
  const a=[1,1,1,1,0],b=[-1,-1,0,0,0];
  assert.ok(Math.abs(angleInDegrees(a,b)-135)<1e-10);
  assert.ok(Math.abs(angleInDegrees(a.map(x=>x*1e300),b.map(x=>x*1e-300))-135)<1e-10);
  assert.equal(angleInDegrees([0,0,0],[1,2,3]),null);
  assert.throws(()=>angleInDegrees([1,2],[1,2,3]),RangeError);
  assert.throws(()=>angleInDegrees([1,Infinity],[1,2]),RangeError);
});

test('replay restores progress and rejects malformed or out-of-order answers',()=>{
  assert.deepEqual(replayLightAngle([]),{scene:0,step:'dot',done:false});
  assert.deepEqual(replayLightAngle(['dot:6']),{scene:0,step:'length',done:false});
  assert.deepEqual(replayLightAngle(['dot:6','length:9,5']),{scene:0,step:'angle',done:false});
  assert.deepEqual(replayLightAngle(['dot:6','length:9,5','angle:26.6']),{scene:1,step:'dot',done:false});
  for(const history of [null,['angle:26.6'],['dot:0'],['dot:6','angle:26.6'],
    ['dot:6','length:5,9'],['dot:6','length:9,5','angle:63.4'],['dot:6',null]]){
    assert.equal(replayLightAngle(history),null);
  }
  const complete=expected.flatMap(([dot,length,angle])=>[`dot:${dot}`,`length:${length.join(',')}`,`angle:${angle}`]);
  assert.deepEqual(replayLightAngle(complete),{scene:6,step:'dot',done:true});
  assert.equal(replayLightAngle([...complete,'dot:6']),null);
});
