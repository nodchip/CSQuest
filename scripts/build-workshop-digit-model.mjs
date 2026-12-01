import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';

const [, , dataDirectory, packageDirectory]=process.argv;
if(!dataDirectory||!packageDirectory)throw new Error('Usage: node scripts/build-workshop-digit-model.mjs <UCI data directory> <directory containing @tensorflow/tfjs@4.22.0>');
const require=createRequire(join(resolve(packageDirectory),'package.json'));
const tf=require('@tensorflow/tfjs');
assert.equal(tf.version.tfjs,'4.22.0');
await tf.setBackend('cpu');

const labels=[3,5,8];
function samples(file,expected,count){
  const data=readFileSync(join(dataDirectory,file));
  assert.equal(createHash('sha256').update(data).digest('hex'),expected);
  const rows=data.toString('ascii').trim().split(/\r?\n/).map(line=>line.split(',').map(Number));
  return labels.map(label=>{
    const selected=rows.filter(row=>row.length===65&&row[64]===label).slice(0,count).map(row=>row.slice(0,64));
    assert.equal(selected.length,count);
    return selected;
  });
}
const train=samples('optdigits.tra','e1b683cc211604fe8fd8c4417e6a69f31380e0c61d4af22e93cc21e9257ffedd',100);
const test=samples('optdigits.tes','6ebb3d2fee246a4e99363262ddf8a00a3c41bee6014c373ed9d9216ba7f651b8',30);
const model=tf.sequential({layers:[
  tf.layers.conv2d({inputShape:[8,8,1],filters:8,kernelSize:3,activation:'relu',kernelInitializer:tf.initializers.glorotUniform({seed:117})}),
  tf.layers.maxPooling2d({poolSize:[2,2],strides:[2,2]}),
  tf.layers.flatten(),
  tf.layers.dense({units:3,activation:'softmax',kernelInitializer:tf.initializers.glorotUniform({seed:203})}),
]});
const weights=()=>model.getWeights().map(tensor=>Array.from(tensor.dataSync()));
const tensor=rows=>tf.tidy(()=>tf.tensor4d(rows.flat(),[rows.length,8,8,1]).div(16));
const x=tensor(train.flat()), xt=test.flat(), y=tf.tidy(()=>tf.oneHot(tf.tensor1d(train.flatMap((group,i)=>group.map(()=>i)),'int32'),3));
function confusion(){
  const predicted=tf.tidy(()=>Array.from(model.predict(tensor(xt)).argMax(1).dataSync()));
  return labels.map((_,i)=>labels.map((_,j)=>predicted.slice(i*30,(i+1)*30).filter(label=>label===j).length));
}
const before=weights(), baseline=confusion();
model.compile({optimizer:tf.train.adam(0.01),loss:'categoricalCrossentropy'});
await model.fit(x,y,{batchSize:30,shuffle:false,epochs:12,verbose:0});
const after=weights(), trained=confusion();
const format=values=>'['+values.map(value=>JSON.stringify(value)).join(',\n')+']';
const source='/*! Optical Recognition of Handwritten Digits, E. Alpaydin and C. Kaynak (1998), UCI Machine Learning Repository. https://doi.org/10.24432/C50P49 • CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ • Subset selected and used to train a model for CSQuest. */\n'+
  '// Rebuild with scripts/build-workshop-digit-model.mjs. See the digit recognition audit.\n'+
  'export const digitWeightsBefore='+format(before)+';\nexport const digitWeightsAfter='+format(after)+';\n'+
  'export const digitTestCards='+format(test)+';\n';
writeFileSync(new URL('../src/workshop-digit-model-data.js',import.meta.url),source);
console.log(JSON.stringify({baseline,trained}));
x.dispose();
y.dispose();
model.dispose();
