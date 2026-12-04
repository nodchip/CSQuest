import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {createHuffman,huffmanCodes,mergeHuffman} from './huffman.js';

const round=value=>Number(value.toFixed(4));
const colors={A:[233,176,75],B:[106,161,209],C:[191,111,95],D:[89,139,114]};
const names={A:'金',B:'青',C:'赤',D:'緑'};
const swatches=(sample,columns,caption,cell=22)=>colorGrid(sample,columns,caption,cell);
const grays=values=>values.map(value=>Array(3).fill(Math.max(0,Math.min(255,Math.round(value)))));

const rows={plain:'AAAAAAAA',bands:'AAAABBCD',mixed:'ABACABAD'};
function runs(row){
  const groups=[];
  for(const color of row){
    const last=groups.at(-1);
    if(last?.color===color)last.count++;
    else groups.push({color,count:1});
  }
  return groups;
}
function treeMarks(node){
  return node.symbol?3:1+treeMarks(node.left)+treeMarks(node.right);
}
function encode(row){
  const weights=Object.fromEntries(Object.keys(names).map(color=>[color,[...row].filter(value=>value===color).length]));
  let tree=createHuffman(weights);
  while(tree.pool.length>1){
    const selected=[...tree.pool].sort((a,b)=>a.weight-b.weight).slice(0,2).map(node=>node.id);
    tree=mergeHuffman({...tree,selected});
  }
  const codes=huffmanCodes(tree);
  const marks=[...row].map(color=>codes[color]).join('');
  const restored=[];
  const root=tree.pool[0];
  let node=root;
  for(const mark of marks){
    node=mark==='0'?node.left:node.right;
    if(node.symbol){restored.push(node.symbol);node=root;}
  }
  const headerLength=Math.ceil(treeMarks(root)/8)*8;
  return {codes,marks,headerLength,restored:restored.join('')};
}
const packing=changingConditions([
  measurement('工房の色見本を別の町へ送ります。一色ずつ二つの印で書く方法と、続く色を「色と回数」でまとめる方法を比べましょう。まとまりには、色の印を二つ、1回から8回を表す印を三つ使います。',
    [['row','色の並び',{plain:'金一色',bands:'金と青が続く',mixed:'同じ色が隣り合わない'}]],({row})=>{
      const groups=runs(rows[row]);
      return [['色のまとまり',groups.map(({color,count})=>names[color]+count).join('、')],
        ['一色ずつ書く印の数',rows[row].length*2],['色と回数で書く印の数',groups.length*5]];
    },[{row:'plain'},{row:'bands'},{row:'mixed'}],({row})=>swatches([...rows[row]].map(color=>colors[color]),8,'左から順に送る色見本。')),
  measurement('今度は、よく出る色に短い印を付けます。色と印の対応を届けるには別に16個の印が必要です。同じ色の比率で、一列だけ送る場合と十列送る場合を比べましょう。',
    [['rows','送る量',{'1':'一列','10':'十列'}]],settings=>{
      const row=rows.bands.repeat(Number(settings.rows)),{codes,marks,headerLength,restored}=encode(row);
      return [['色と印の対応',Object.keys(names).map(color=>names[color]+' '+codes[color]).join('、')],
        ['すべて二つずつで書く印の数',row.length*2],['短い印を使ったときの絵だけの印の数',marks.length],
        ['対応の記録も届けるときの印の数',marks.length+headerLength],['読み戻した色',restored===row?'元と同じ':'元と違う']];
    },[{rows:1},{rows:10}]),
]);

const patches={top:[4,4,0,0],left:[4,0,4,0],corners:[4,0,0,4]};
function cosinePatch(mode){
  const weights={mean:[1,1,1,1],vertical:[1,1,-1,-1],horizontal:[1,-1,1,-1],diagonal:[1,-1,-1,1]};
  const pixels=patches[mode];
  return Object.values(weights).map(row=>row.reduce((sum,weight,i)=>sum+pixels[i]*weight/2,0));
}
function pairwise(values){
  const pairs=[values.slice(0,2),values.slice(2)];
  const averages=pairs.map(([a,b])=>(a+b)/2),details=pairs.map(([a,b])=>(a-b)/2);
  return {averages,details,mean:(averages[0]+averages[1])/2,coarse:(averages[0]-averages[1])/2};
}
function waves(input){
  return input.map((_,k)=>{
    const values=input.map((n,i)=>[n*Math.cos(2*Math.PI*k*i/input.length),-n*Math.sin(2*Math.PI*k*i/input.length)]);
    return [0,1].map(axis=>round(values.reduce((sum,value)=>sum+value[axis],0)));
  });
}
const transforms=changingConditions([
  measurement('四つの区画を持つ布です。上だけ、左だけ、斜めに色がある布を台に置き、それぞれどの向きの明暗が強いか調べましょう。',
    [['patch','布の色',{top:'上が明るい',left:'左が明るい',corners:'斜めの二か所が明るい'}]],({patch})=>{
      const [mean,vertical,horizontal,diagonal]=cosinePatch(patch);
      return [['全体の明るさの印',mean],['上下の明暗の印',vertical],['左右の明暗の印',horizontal],['斜めの明暗の印',diagonal]];
    },[{patch:'top'},{patch:'left'},{patch:'corners'}],({patch})=>swatches(grays(patches[patch].map(n=>55*n)),2,'明るい区画ほど白く表示。',38)),
  measurement('今度は布を横に並べ、隣同士の二組で明るさの平均と差を取ります。明るい所がまとまる布と交互に現れる布では、どこに差が出るでしょうか。',
    [['patch','左から並べた明るさ',{top:'4、4、0、0',left:'4、0、4、0'}]],({patch})=>{
      const {averages,details,mean,coarse}=pairwise(patches[patch]);
      return [['最初の二組の平均',averages.join('、')],['最初の二組の差の半分',details.join('、')],
        ['布全体の平均',mean],['二組の平均の差の半分',coarse]];
    },[{patch:'top'},{patch:'left'}],({patch})=>swatches(grays(patches[patch].map(n=>55*n)),4,'左から並べた明暗。')),
  measurement('同じ波の模様を輪に巻きます。山が初めに来る波と、そこから四分の一周ずれた波を物差しにして、模様を読み取ります。布を四分の一周回すと、二つの物差しで取った値はどう変わるでしょうか。',
    [['start','読み始め',{crest:'波の一番高い所',next:'そこから四分の一周先'}]],({start})=>{
      const wave=[1,0,-1,0],input=start==='crest'?wave:[...wave.slice(1),wave[0]];
      const coefficients=waves(input);
      const pair=[coefficients[1],coefficients[3]].map(value=>'（'+value.join('、')+'）').join(' ／ ');
      return [['読んだ四つの値',input.join('、')],['明るさの合計',coefficients[0][0]],
        ['対になる波の印（山から、四分の一周先から）',pair]];
    },[{start:'crest'},{start:'next'}]),
]);

function sampleWave(count,cycles,soften){
  const strength=soften&&cycles>=count/2?0:1;
  return Array.from({length:count},(_,i)=>strength*Math.cos(2*Math.PI*cycles*i/count));
}
function sampled({count,cycles,soften}){
  return sampleWave(Number(count),Number(cycles),soften==='on');
}
const record=['count','測る場所の数',{'8':'8か所','16':'16か所'}];
const motif=['cycles','見本の縞',{'2':'山が二つ','6':'山が六つ'}];
const seeds=[100,103,150,201],mark=[1,0,1,0];
function marked({embed,copy}){
  const pixels=embed==='on'?seeds.map((n,i)=>n-n%2+mark[i]):seeds;
  return copy==='four'?pixels.map(n=>n-n%4):pixels;
}
const copies=changingConditions([
  measurement('細い縞と太い縞を、同じ長さのところで測ります。8か所だと二つの見本が同じ値にならないか確かめてください。16か所へ増やす場合と、細い縞を弱めてから8か所で測る場合も試します。',
    [record,motif,['soften','測る前の支度',{off:'見たまま測る',on:'細すぎる縞を落ち着かせる'}]],settings=>{
      const wave=sampled(settings),reference=sampleWave(wave.length,2,false);
      const error=Math.max(...wave.map((n,i)=>Math.abs(n-reference[i])));
      return [['測った明暗',wave.map(round).join('、')],['山が二つの見本との最大の差',round(error)]];
    },[{count:8,cycles:2,soften:'off'},{count:8,cycles:6,soften:'off'},
      {count:16,cycles:6,soften:'off'},{count:8,cycles:6,soften:'on'}],
    settings=>swatches(grays(sampled(settings).map(n=>128+100*n)),Number(settings.count),'左から順に、測った場所の明暗。',14)),
  measurement('絵の四区画に、明るさが奇数・偶数・奇数・偶数になるよう工房の印を入れます。そのまま写す場合と、明るさを四目盛りごとにそろえて写す場合で、印を読めるか試しましょう。',
    [['embed','絵の支度',{off:'そのまま',on:'工房の印を入れる'}],['copy','写し方',{exact:'同じ明るさで写す',four:'四目盛りごとに切り下げる'}]],settings=>{
      const values=marked(settings);
      return [['写した明るさ',values.join('、')],['読めた並び',values.map(n=>n%2?'奇':'偶').join('、')],
        ['工房の印と一致',values.every((n,i)=>n%2===mark[i])?'する':'しない']];
    },[{embed:'off',copy:'exact'},{embed:'on',copy:'exact'},{embed:'on',copy:'four'}],
    settings=>swatches(grays(marked(settings)),4,'写した絵の四区画。')),
]);

export const workshopImageRecordExperiments={
  'workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook':packing,
  'workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns':transforms,
  'workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives':copies,
};
