import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const marks={pass:'ab',miss:'aa',late:'aab'};
const gateRows={S:{a:['S','M'],b:['S']},M:{a:[],b:['E']},E:{a:[],b:[]}};
const gateNames={S:'入口',M:'脇道',E:'出口'};
function followGate(band,keep){
  let places=['S'];
  const trace=[];
  for(const mark of marks[band]){
    places=[...new Set(places.flatMap(place=>gateRows[place][mark]))];
    if(keep==='first')places=places.slice(0,1);
    trace.push(places.map(place=>gateNames[place]).join('と')||'行き先なし');
  }
  return {trace,passed:places.includes('E')};
}
const gate=measurement('青の印で入口に戻る道と脇道に入る道に分かれます。脇道で赤を読むと出口に着きます。候補を全部つないだ札と、先に書いてある行き先だけを残す札を試そう。',
  [['band','門に渡す帯',{pass:'青赤',miss:'青青',late:'青青赤'}],
    ['keep','行き先の残し方',{all:'候補をまとめて残す',first:'先に書いてある一つを残す'}]],
  row=>{
    const {trace,passed}=followGate(row.band,row.keep);
    return [['印ごとの行き先',trace.join(' → ')],['門',passed?'出口に着いた':'出口に着かなかった']];
  },
  [{band:'pass',keep:'all'},{band:'pass',keep:'first'},{band:'miss',keep:'all'},{band:'late',keep:'all'}],
  row=>picture('帯を読んでいる途中の行き先',ctx=>{
    const {trace,passed}=followGate(row.band,row.keep);
    for(const [i,places] of trace.entries()){
      const x=21+i*109;
      ctx.fillStyle=i===trace.length-1&&passed?'#ddad70':'#a3c2ac';ctx.fillRect(x,64,100,42);
      ctx.fillStyle='#274337';ctx.fillText(String(i+1)+'つ目',x+7,51);
      ctx.fillText(places,x+7,89);
    }
  }));

const bands={mirror:'abba',different:'abab',long:'abccba'};
function testMiddle(band,middle){
  const stack=[...band.slice(0,middle)];
  for(const mark of band.slice(middle)){
    if(stack.pop()!==mark)return false;
  }
  return stack.length===0;
}
const seal=measurement('真ん中に印のない帯を調べます。前半は見た色を下から積み、後半の色が山の一番上と合うたびに札を取り除きます。積むのをやめる場所を替えると、どこで最後まで合うかな。',
  [['band','調べる帯',{mirror:'青赤赤青',different:'青赤青赤',long:'青赤金金赤青'}],
    ['middle','積むのをやめる場所',{one:'一つ目の後',two:'二つ目の後',three:'三つ目の後',all:'どの位置も試す'}]],
  ({band,middle})=>{
    const strip=bands[band];
    const choices=middle==='all'?Array.from({length:strip.length+1},(_,i)=>i):[{one:1,two:2,three:3}[middle]];
    const winners=choices.filter(middle=>testMiddle(strip,middle));
    return [['試した区切り',choices.length+'か所'],['最後まで合う区切り',winners.length?winners.join('・')+'つ目の後':'見つからなかった']];
  },
  [{band:'mirror',middle:'one'},{band:'mirror',middle:'two'},{band:'different',middle:'all'},{band:'long',middle:'all'}]);

const maximum=measurement('二色の印を置ける帯に、機械の目印が一つあります。帯の長さを変えて、印と目印の組み合わせを数えよう。工房の机では、帯と同じ数の枠を取る場合と、帯の長さどうしを掛けた数だけ枠を取る場合も比べます。',
  [['length','帯の長さ',{2:'2か所',4:'4か所',8:'8か所'}]],
  ({length})=>{
    const n=Number(length);
    return [['帯と目印の組み合わせ',n*2**n+'通り'],['帯と同じ数だけの枠',n+'枠'],['帯の長さどうしを掛けた枠',n*n+'枠']];
  },
  [{length:2},{length:4},{length:8}]);

function explore(mode,limit){
  const steps=[0,0];
  for(let turn=0;turn<limit;turn++){
    const branch=mode==='parallel'?turn%2:0;
    steps[branch]++;
    if(branch===1&&steps[1]===3)break;
  }
  return steps;
}
const branches=measurement('左は足を進めても同じ場所を回る道。右は三歩目で出口に着く道です。左が終わるまで待つ場合と、左右を一歩ずつ交互に調べる場合を比べよう。',
  [['mode','確かめ方',{wait:'左の道が終わるまで待つ',parallel:'左右を交互に一歩ずつ'}],
    ['limit','使える足取り',{4:'4歩まで',6:'6歩まで'}]],
  ({mode,limit})=>{
    const [left,right]=explore(mode,Number(limit));
    return [['左を調べた歩数',left+'歩'],['右を調べた歩数',right+'歩'],['出口',right===3?'右で見つかった':'まだ見つかっていない']];
  },
  [{mode:'wait',limit:6},{mode:'parallel',limit:4},{mode:'parallel',limit:6}]);

const lengths=[4,2,1];
function addLengths(rule,turns){
  let total=0,index=0;
  for(let i=0;i<turns&&index<lengths.length;i++){
    if(rule==='stall')continue;
    if(rule!=='omit'||index!==1)total+=lengths[index];
    index++;
  }
  return {total,index,expected:lengths.slice(0,index).reduce((sum,value)=>sum+value,0)};
}
const count=measurement('長さ4、2、1の木切れを並べました。一本ずつ測って合計を帳面に書きます。次に進まない場合や、二本目の長さを書き忘れた場合も動かそう。',
  [['rule','測るときの手順',{add:'長さを足して次へ進む',omit:'二本目の長さを足さずに進む',stall:'同じ場所に留まる'}],
    ['turns','作業を動かす回数',{2:'二回',3:'三回'}]],
  ({rule,turns})=>{
    const {total,index,expected}=addLengths(rule,Number(turns));
    return [['帳面の合計',total],['済んだ分との照らし合わせ',total===expected?'合計が合っている':'済んだ分の合計は'+expected],
      ['残った木切れ',(lengths.length-index)+'本']];
  },
  [{rule:'add',turns:2},{rule:'add',turns:3},{rule:'omit',turns:3},{rule:'stall',turns:3}],
  ({rule,turns})=>picture('済んだ木切れと帳面の合計',ctx=>{
    const {index,total}=addLengths(rule,Number(turns));
    for(const [i,length] of lengths.entries()){
      const y=34+i*30;
      ctx.fillStyle=i<index?'#cda576':'#9fbeae';ctx.fillRect(29,y,length*38,22);
      ctx.fillStyle='#274337';ctx.fillText(String(length),38,y+15);
    }
    ctx.fillText('帳面の合計 '+total,29,147);
  }));

function merge(left,right,rule){
  if(!left.length||!right.length)return [...left,...right];
  const takeLeft=rule==='small'?left[0]<=right[0]:left[0]>=right[0];
  return takeLeft?[left[0],...merge(left.slice(1),right,rule)]:[right[0],...merge(left,right.slice(1),rule)];
}
const joining=measurement('小さい順に並んだ荷の列を合わせます。二つの先頭を比べ、片方から一つ取ったら、残りも同じ決まりで合わせます。初めに大きい札を取ると、あとから順を整えられるかな。',
  [['rule','先頭から取る荷',{small:'小さいほう',large:'大きいほう'}]],
  ({rule})=>{
    const joined=merge([2,6],[1,3,7],rule);
    const mismatch=joined.findIndex((value,i)=>i>0&&value<joined[i-1]);
    return [['合わせた列',joined.join(' → ')],['小さい順',mismatch<0?'最後まで守った':(mismatch+1)+'番目で前より小さくなった']];
  },
  [{rule:'small'},{rule:'large'}]);

function searchTree(target,layout){
  const left={n:4,left:{n:2}};
  const right={n:9};
  if(layout==='swapped')right.left={n:5};
  let branch={n:7,left,right};
  const includes=(node)=>Boolean(node&&(node.n===target||includes(node.left)||includes(node.right)));
  const present=includes(branch);
  const path=[];
  while(branch&&branch.n!==target){
    path.push(branch.n);
    branch=target<branch.n?branch.left:branch.right;
  }
  if(branch)path.push(branch.n);
  return {path,found:Boolean(branch),present};
}
const tree=measurement('番号の小さい札を左、大きい札を右に置く枝棚で、探す番号と目の前の番号を比べます。五番を探し、五番を置かなかった棚と、約束を破って右に置いた棚を比べよう。',
  [['target','探す番号',{2:'2番',5:'5番'}],['layout','枝棚の並べ方',{ordered:'小さい札を左に置いた棚',swapped:'5番だけ右に置いた棚'}]],
  ({target,layout})=>{
    const {path,found,present}=searchTree(Number(target),layout);
    return [['調べた番号',path.join(' → ')],['たどった先',found?'札を見つけた':'空の枝'],
      ['棚全体の札',found?'見つけた札がある':present?'探さなかった右の枝にある':'置かれていない']];
  },
  [{target:2,layout:'ordered'},{target:5,layout:'ordered'},{target:5,layout:'swapped'}]);

export const workshopBranchesAndPromisesExperiments={
  'workshop-follow-any-accepting-branch-with-the-right-kind-of-memory':changingConditions([gate,seal,maximum,branches]),
  'workshop-keep-a-claim-true-through-each-step':changingConditions([count,joining,tree]),
};
