import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const left=['青','赤','青','金'];
const right=['赤','青','青','金'];
const picks={blue:['青','青','金'],red:['赤','青','金'],reverse:['金','青'],cross:['青','赤']};
function locate(band,pattern){
  const hits=[];
  let next=0;
  for(const color of pattern){
    const index=band.indexOf(color,next);
    if(index<0)break;
    hits.push(index);
    next=index+1;
  }
  return hits;
}
const order=measurement('二本の帯から同じ色を同じ順に取ります。途中の色は飛ばせます。選んだ色が両方の帯で順に見つかるか確かめよう。',
  [['pattern','選ぶ色の並び',Object.fromEntries(Object.entries(picks).map(([id,colors])=>[id,colors.join(' → ')]))]],
  row=>{
    const pattern=picks[row.pattern];
    const hits=[left,right].map(band=>locate(band,pattern).length);
    return [['一本目で選べた位置',hits[0]+'か所'],['二本目で選べた位置',hits[1]+'か所'],
      ['色の並び',hits.every(n=>n===pattern.length)?'両方で同じ順に選べた':'同じ順に選べなかった']];
  },
  [{pattern:'blue'},{pattern:'red'},{pattern:'reverse'},{pattern:'cross'}],
  row=>picture('二本の帯と、選んだ色の位置',ctx=>{
    const fill={青:'#6b9bc5',赤:'#cf826c',金:'#d6b56a'};
    for(const [i,band] of [left,right].entries()){
      const y=26+i*62;
      const selected=locate(band,picks[row.pattern]);
      for(const [j,color] of band.entries()){
        const x=55+j*58;
        ctx.fillStyle=fill[color];ctx.fillRect(x,y,44,37);
        ctx.fillStyle='#253a35';ctx.fillText((selected.includes(j)?'● ':'')+color,x+6,y+24);
      }
    }
  }));
export function lengths(a,b,keep){
  let last=Array(b.length+1).fill(0);
  const grid=keep?[last]:null;
  for(const item of a){
    const row=[0];
    for(const [index,color] of b.entries()){
      const j=index+1;
      row.push(item===color?last[j-1]+1:Math.max(row[j-1],last[j]));
    }
    grid?.push(row);
    last=row;
  }
  return {length:last.at(-1),grid};
}
const storage=['keep','残す記録',{full:'表を全部残す',rolling:'新しい二行を残す'}];
const rows=measurement('一マスずつ、そこまでで選べる一番長い並びの長さを数えます。表を全部残す場合と新しい二行だけ残す場合を試し、長さと必要なマスの数を比べよう。',
  [storage],row=>{
    const full=row.keep==='full';
    const {length}=lengths(left,right,full);
    return [['必要なマス',(full?(left.length+1):2)*(right.length+1)+'マス'],['一番長い並び',length+'か所'],
      ['途中の行',full?'どの行も残る':'古い行は上書きされる']];
  },
  [{keep:'full'},{keep:'rolling'}]);
function trace(mode){
  const grid=mode==='full'?lengths(left,right,true).grid:null;
  let calculated=0;
  const size=(i,j)=>{
    if(grid)return grid[i][j];
    calculated+=i*j;
    return lengths(left.slice(0,i),right.slice(0,j),false).length;
  };
  let i=left.length,j=right.length;
  const output=[];
  while(i>0&&j>0){
    if(left[i-1]===right[j-1]){
      output.unshift(left[i-1]);i--;j--;
    }else if(size(i-1,j)>=size(i,j-1))i--;
    else j--;
  }
  return {output,calculated};
}
const repeat=measurement('見本として並びも渡すことになりました。全部の表をたどる場合と、二行だけで足りないところを数え直す場合を試そう。',
  [['keep','並びをたどるとき',{full:'残した表をそのまま使う',rolling:'二行のまま、数え直さない',recompute:'二行で、必要なところを数え直す'}]],
  row=>{
    if(row.keep==='rolling')return [['色の並び','途中の行がないので、このたどり方では戻れない']];
    const {output,calculated}=trace(row.keep);
    return [['色の並び',output.join(' → ')],['数え直したマス',calculated+'マス']];
  },
  [{keep:'full'},{keep:'rolling'},{keep:'recompute'}]);
const ribbon=changingConditions([order,rows,repeat]);

const boxes=['n','箱の数',{1:'1箱',2:'2箱',4:'4箱',8:'8箱'}];
const work=n=>3*n*n+2*n+7;
function bound(row){
  const n=Number(row.n);
  return {n,actual:work(n),cap:(row.cap==='low'?3:12)*n*n};
}
const upper=measurement('箱を並べる仕事には、箱が増えると増える分と、はじめに必ず行う7回があります。箱の数を変え、二つの上限を試そう。下の上限は箱の数を二度掛けた数の3倍、上の上限は12倍です。',
  [boxes,['cap','作業回数の上限',{low:'箱の数を二度掛けた数の3倍',high:'箱の数を二度掛けた数の12倍'}]],
  row=>{
    const {actual,cap}=bound(row);
    return [['作業の回数',actual+'回'],['見積もり',cap+'回'],['結果',actual>cap?'上限を超えた':'上限に収まった']];
  },
  [{n:1,cap:'low'},{n:1,cap:'high'},{n:2,cap:'high'},{n:8,cap:'high'}],
  row=>picture('作業回数と選んだ上限',ctx=>{
    const {actual,cap}=bound(row);
    const scale=225/Math.max(actual,cap);
    ctx.fillStyle='#c6dbcb';ctx.fillRect(28,44,actual*scale,26);
    ctx.fillStyle='#e3b58e';ctx.fillRect(28,91,cap*scale,26);
    ctx.fillStyle='#29483c';ctx.fillText('作業 '+actual+'回',30,36);ctx.fillText('上限 '+cap+'回',30,84);
  }));
const growth=measurement('作業を上と下から見積もります。箱の数を二度掛けた数と三度掛けた数をそれぞれ試そう。上から収まっていても、下からの見積もりも合うか確かめてね。',
  [boxes,['power','箱の数を掛け合わせる回数',{2:'二度',3:'三度'}]],
  row=>{
    const n=Number(row.n),scale=n**Number(row.power),actual=work(n);
    const low=3*scale,high=12*scale;
    return [['下の見積もり',low+'回'],['作業',actual+'回'],['上の見積もり',high+'回'],
      ['結果',actual<low?'下の見積もりより作業が少ない':'上下の見積もりの間に入る']];
  },
  [{n:1,power:3},{n:4,power:3},{n:4,power:2}]);
const room=measurement('同じ仕事に、札を仮置きする棚もいります。棚には箱ごとに2枠、仕事全体でさらに5枠が必要です。仕事の回数と、仮置きの枠の増え方を別々に確かめよう。',
  [boxes,['limit','仮置きの上限',{fixed:'いつも7枠',scaled:'箱一つにつき7枠'}]],
  row=>{
    const n=Number(row.n),space=2*n+5,available=row.limit==='fixed'?7:7*n;
    return [['作業の回数',work(n)+'回'],['必要な枠',space+'枠'],['用意した枠',available+'枠'],['棚',available<space?'枠が足りない':'枠に収まる']];
  },
  [{n:1,limit:'fixed'},{n:4,limit:'fixed'},{n:4,limit:'scaled'}]);
const bounds=changingConditions([upper,growth,room]);

export const workshopRibbonAndBoundsExperiments={
  'workshop-save-two-rows-or-keep-the-whole-ribbon-grid':ribbon,
  'workshop-put-a-ceiling-and-a-floor-on-work':bounds,
};
