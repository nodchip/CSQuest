import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const trail=['西門','森','峠','谷','東門'];
const splitTrail=measurement('西門から東門まで、片側を二歩ずつ調べる案です。どこで道を分けると、両側とも二歩で届くかな。',
  [['stop','道を分ける場所',{wood:'森',pass:'峠',valley:'谷'}]],
  ({stop})=>{
    const index={wood:1,pass:2,valley:3}[stop];
    return [['西門から中継まで',index+'歩'],['中継から東門まで',(trail.length-1-index)+'歩'],
      ['両側とも二歩以内',index===2?'届く':'片側が届かない']];
  },
  [{stop:'wood'},{stop:'pass'},{stop:'valley'}],
  ({stop})=>picture('西門と東門の間で選んだ中継点',ctx=>{
    ctx.strokeStyle='#76897d';ctx.beginPath();ctx.moveTo(36,76);ctx.lineTo(324,76);ctx.stroke();
    for(const [i,label] of trail.entries()){
      const x=36+i*72;
      ctx.fillStyle=label==={wood:'森',pass:'峠',valley:'谷'}[stop]?'#e1ad75':'#a9c7b4';
      ctx.fillRect(x-15,61,30,30);
      ctx.fillStyle='#274337';ctx.fillText(label,x-13,114);
    }
  }));

function checkTrail(steps){
  if(steps===1)return {cards:1,peak:1};
  const first=checkTrail(steps/2),second=checkTrail(steps/2);
  return {cards:1+first.cards+second.cards,peak:1+Math.max(first.peak,second.peak)};
}
const reuseDesk=measurement('長い道も、足跡が一歩になるまで半分ずつに分けます。調べ終えた札から片づける机と、全部の札を広げたままにする机を比べよう。',
  [['length','道の長さ',{4:'4歩',8:'8歩',16:'16歩'}],['desk','札の置き方',{reuse:'済んだ札を片づける',keep:'済んでも残す'}]],
  ({length,desk})=>{
    const {cards,peak}=checkTrail(Number(length));
    return [['調べた札の合計',cards+'枚'],['机に同時に置く札の最大',(desk==='reuse'?peak:cards)+'枚']];
  },
  [{length:4,desk:'reuse'},{length:16,desk:'reuse'},{length:16,desk:'keep'}]);

function followCounter(bits,mode){
  const capacity=2**bits;
  const seen=new Set();
  let state=0;
  while(!seen.has(state)){
    seen.add(state);
    if(mode==='halt'&&state===capacity-1)return [seen.size,'最後の並びで止まった'];
    state=(state+1)%capacity;
  }
  return [seen.size,'同じ並びに戻った'];
}
const countStates=measurement('明かりが点くか消えるかで、機械が今いる場所を覚えます。並びを順に変え、最後で止める場合と最初に戻す場合を試そう。',
  [['bits','明かりの数',{2:'2つ',3:'3つ',4:'4つ'}],['mode','最後まで進んだら',{halt:'止める',cycle:'最初に戻す'}]],
  ({bits,mode})=>{
    const [count,outcome]=followCounter(Number(bits),mode);
    return [['戻るか止まるまでに通った並び',count+'通り'],['機械',outcome]];
  },
  [{bits:2,mode:'halt'},{bits:4,mode:'halt'},{bits:4,mode:'cycle'}]);

const bands={yes:'1101',no:'1100',early:'011'};
const colorBand=measurement('青と赤の帯を一つずつ読みます。最後の二つが青、赤の順なら門が開きます。途中で開く印がそろった帯も、端まで読んでみよう。',
  [['band','読む帯',{yes:'赤赤青赤',no:'赤赤青青',early:'青赤赤'}]],
  ({band})=>{
    let state='なし';
    const trace=[];
    for(const mark of bands[band]){
      state=mark==='0'?'青':state==='青'?'青赤':'なし';
      trace.push(state);
    }
    return [['覚えている印の移り変わり',trace.join(' → ')],['門',state==='青赤'?'開いた':'閉じたまま']];
  },
  [{band:'yes'},{band:'no'},{band:'early'}],
  ({band})=>picture('門が読み終えた帯の印',ctx=>{
    for(const [i,mark] of [...bands[band]].entries()){
      const x=32+i*68;
      ctx.fillStyle=mark==='0'?'#8cb6cc':'#d29580';ctx.fillRect(x,63,53,38);
      ctx.fillStyle='#274337';ctx.fillText(mark==='0'?'青':'赤',x+15,86);
    }
    ctx.fillText('帯の端まで読む',32,133);
  }));

const boxOrders={fits:'([])',cross:'([)]',open:'(()'};
const boxStack=measurement('丸箱に角箱を入れて開くと、先に閉められるのは内側の角箱です。箱を開け閉めする順を替え、途中で閉められなくなるか、最後まで箱が残るかを調べよう。',
  [['order','箱の開け閉め',{fits:'丸を開く・角を開く・角を閉める・丸を閉める',cross:'丸を開く・角を開く・丸を閉める・角を閉める',open:'丸を開く・丸を開く・丸を閉める'}]],
  ({order})=>{
    const stack=[];
    const kind={'(':'丸箱','[':'角箱'};
    for(const token of boxOrders[order]){
      if(Object.hasOwn(kind,token))stack.push(token);
      else if(stack.at(-1)===(token===')'?'(':'['))stack.pop();
      else return [['結果',kind[stack.at(-1)]+'が内側にあり、その順では閉められない']];
    }
    return [['結果',stack.length?stack.map(mark=>kind[mark]).join('・')+'が開いたまま':'すべて閉じた']];
  },
  [{order:'fits'},{order:'cross'},{order:'open'}]);

const patterns={pairs:'aabbcc',missing:'aabcc',mixed:'abcabc'};
const markTriples=measurement('白、青、赤の札が色ごとにまとまり、どの色も同じ枚数か調べます。白、青、赤から一枚ずつ選んで印を付け、組を作れない色が残るか見よう。',
  [['strip','並べる帯',{pairs:'白白・青青・赤赤',missing:'白白・青・赤赤',mixed:'白青赤・白青赤'}]],
  ({strip})=>{
    const source=patterns[strip];
    if(!/^a+b+c+$/.test(source))return [['できた組','0組'],['結果','色が順にまとまっていない']];
    const marked=[...source];
    let count=0;
    while(marked.includes('a')&&marked.includes('b')&&marked.includes('c')){
      for(const color of ['a','b','c'])marked[marked.indexOf(color)]='✓';
      count++;
    }
    return [['できた組',count+'組'],['結果',marked.every(mark=>mark==='✓')?'札がすべてそろった':'組を作れない札が残った']];
  },
  [{strip:'pairs'},{strip:'missing'},{strip:'mixed'}]);

const copyBand=measurement('読み取り機は、二つ目の印を帯の先の空いた場所へ写します。それから最初の印を見ます。青なら止まり、赤なら二つの場所を交互に行き来します。',
  [['strip','渡す帯',{blue:'青赤',red:'赤青'}]],
  ({strip})=>{
    const tape=strip==='blue'?['青','赤']:['赤','青'];
    tape.push(tape[1]);
    const accepted=tape[0]==='青';
    return [['新しく使った場所','3番目'],['写し終えた帯',tape.join('・')],
      ['写した後の動き',accepted?'3 → 停止':'3 → 2 → 3（同じ動きが続く）'],['門',accepted?'開いた':'開かず、機械は止まっていない']];
  },
  [{strip:'blue'},{strip:'red'}]);

export const workshopTrailsAndReadersExperiments={
  'workshop-reach-the-far-gate-by-reusing-the-middle-check':changingConditions([splitTrail,reuseDesk,countStates]),
  'workshop-choose-which-reading-device-has-enough-memory':changingConditions([colorBand,boxStack,markTriples,copyBand]),
};
