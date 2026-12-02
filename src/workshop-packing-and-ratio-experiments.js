import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const boards=['n','板の数',{2:'2枚',8:'8枚',32:'32枚'}];
const loads={small:'板の番号を一つずつ控える',same:'二つの番号の組を控える',large:'全組を板ごとに控える'};
const ratio=(n,type)=>type==='small'?1/n:type==='same'?1:n;
const ratioResult=n=>Object.entries(loads).map(([type,label])=>[label,ratio(n,type)+'倍']);
const scale=measurement('工房では一枚目と二枚目の板の番号を順に控え、同じ番号が二つ並ぶ組も作ります。組の数を基準に、板を一枚ずつ控える場合と、板ごとに全組を控える場合を比べよう。',
  [boards],row=>ratioResult(Number(row.n)),[{n:2},{n:8},{n:32}],
  row=>picture('三つの仕事が、番号の組を控える場合の何倍か',ctx=>{
    for(const [i,[type,label]] of Object.entries(loads).entries()){
      const n=Number(row.n),y=27+i*43,value=ratio(n,type);
      const marker=Math.round(160+Math.log2(value)*21);
      ctx.strokeStyle='#aebbb0';ctx.beginPath();ctx.moveTo(29,y+15);ctx.lineTo(291,y+15);ctx.stroke();
      ctx.fillStyle='#a56948';ctx.fillRect(marker-3,y+10,6,11);
      ctx.fillStyle='#29483c';ctx.fillText(label+' '+value+'倍',29,y);
    }
    ctx.fillText('各線の中央が基準の1倍',98,156);
  }));
const compare=measurement('二つの番号の組を控える仕事を基準に、四分の一や四倍の目印を置いて調べます。板が増えると目印の外へ出る仕事と、基準の位置にとどまる仕事を確かめよう。',
  [boards,['work','比べる仕事',loads],['mark','目印',{quarter:'基準の4分の1',same:'基準と同じ',four:'基準の4倍'}]],
  row=>{
    const n=Number(row.n),value=ratio(n,row.work),mark={quarter:.25,same:1,four:4}[row.mark];
    return [['基準に対する仕事',value+'倍'],['目印',mark+'倍'],
      ['位置',value===mark?'目印と同じ':value<mark?'目印より小さい':'目印より大きい']];
  },
  [{n:2,work:'small',mark:'quarter'},{n:8,work:'small',mark:'quarter'},
    {n:2,work:'large',mark:'four'},{n:8,work:'large',mark:'four'},{n:8,work:'same',mark:'same'}]);
const bounded=measurement('別の手順では、板が偶数なら基準と同じ仕事をし、奇数ならその二倍です。板を一枚増やすたびに位置が変わります。上下に目印を置き、両方の数で収まる範囲を探そう。',
  [['n','板の数',{8:'8枚',9:'9枚',32:'32枚',33:'33枚'}],['bounds','上下の目印',{narrow:'1倍以上、1倍以下',fit:'1倍以上、2倍以下'}]],
  row=>{
    const n=Number(row.n),value=n%2?2:1;
    const max=row.bounds==='fit'?2:1;
    return [['基準に対する仕事',value+'倍'],['範囲',value<=max?'上下の目印の間に入る':'上の目印を超える']];
  },
  [{n:8,bounds:'narrow'},{n:9,bounds:'narrow'},{n:9,bounds:'fit'},{n:32,bounds:'fit'},{n:33,bounds:'fit'}]);
const relative=changingConditions([scale,compare,bounded]);

const plans={look:{name:'目当ての半分だけ調べる',branches:1,join:()=>1},
  join:{name:'両方の半分を調べて合わせる',branches:2,join:n=>n},
  four:{name:'半分の大きさの仕事を四つ行う',branches:4,join:n=>n},
  lift:{name:'半分だけ調べ、全部をまとめる',branches:1,join:n=>n}};
const planChoices=Object.fromEntries(Object.entries(plans).map(([id,plan])=>[id,plan.name]));
function levels(n,plan){
  const result=[];
  for(let size=n,count=1;size>=1;size/=2,count*=plan.branches){
    result.push({size,count,work:count*(size===1?1:plan.join(size))});
  }
  return result;
}
function packing(row){
  const plan=plans[row.plan];
  const steps=levels(Number(row.n),plan);
  const total=steps.reduce((sum,step)=>sum+step.work,0);
  return [...steps.map(({size,count,work},i)=>[(i+1)+'段目',size+'箱の仕事が'+count+'つ、合わせて'+work+'回']),
    ['すべての段',total+'回']];
}
const workTypes=['plan','分けたあとの手順',planChoices];
const smallBoxes=['n','箱の数',{2:'2箱',4:'4箱',8:'8箱'}];
const packingTypes=measurement('倉庫では箱の数を半分にした小さな仕事を使います。箱が一つなら作業は1回です。8箱を三通りに分けて、各段の仕事とまとめる手間を比べよう。',
  [['n','箱の数',{8:'8箱'}],workTypes],packing,[{n:8,plan:'look'},{n:8,plan:'join'},{n:8,plan:'four'}],
  row=>picture('箱を分けた各段の仕事量',ctx=>{
    const steps=levels(Number(row.n),plans[row.plan]);
    for(const [i,{count,work}] of steps.entries()){
      const y=24+i*33;
      ctx.fillStyle='#c7dacc';ctx.fillRect(31,y+5,235*Math.log2(work+1)/7,10);
      ctx.fillStyle='#29483c';ctx.fillText((i+1)+'段目　'+count+'つの仕事で'+work+'回',31,y);
    }
  }));
const packingSize=measurement('半分の大きさの仕事を四つ行う手順で箱を増やそう。2箱、4箱、8箱では、いちばん下の段の手間がどう変わるかな。',
  [smallBoxes],row=>packing({...row,plan:'four'}),[{n:2},{n:4},{n:8}]);
const concentration=measurement('16箱で四つの手順を試します。上の段から下の段に進むと、手間は減る、同じくらい続く、増える、のどれになるかな。',
  [['n','箱の数',{16:'16箱'}],workTypes],
  row=>{
    const entries=levels(Number(row.n),plans[row.plan]);
    const first=entries[0].work,last=entries.at(-1).work;
    return [...packing(row),['最初と最後の段',first===last?'同じ回数':first>last?'最初の段の方が多い':'最後の段の方が多い']];
  },
  [{n:16,plan:'look'},{n:16,plan:'join'},{n:16,plan:'four'},{n:16,plan:'lift'}]);
const packingTree=changingConditions([packingTypes,packingSize,concentration]);

export const workshopPackingAndRatioExperiments={
  'workshop-compare-work-that-outgrows-or-falls-below-a-baseline':relative,
  'workshop-count-work-at-each-level-of-the-packing-tree':packingTree,
};
