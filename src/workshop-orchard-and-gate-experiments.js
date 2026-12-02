import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const tags=Array.from({length:15},(_,i)=>i+1);
function middleFirst(values){
  if(!values.length)return [];
  const mid=Math.floor(values.length/2);
  return [values[mid],...middleFirst(values.slice(0,mid)),...middleFirst(values.slice(mid+1))];
}
function insert(node,value){
  if(!node)return {value,left:null,right:null};
  const branch=value<node.value?'left':'right';
  node[branch]=insert(node[branch],value);
  return node;
}
const tree=order=>order.reduce(insert,null);
const trees={line:tree(tags),even:tree(middleFirst(tags))};
function lookup(node,goal){
  const visited=[];
  while(node){
    visited.push(node.value);
    if(goal===node.value)break;
    node=node[goal<node.value?'left':'right'];
  }
  return visited;
}
function treePicture(row){
  return picture('札の枝と、探すときにたどった枝',ctx=>{
    const visited=lookup(trees[row.shape],Number(row.target));
    if(row.shape==='line'){
      ctx.fillStyle='#29483c';
      ctx.fillText('片側に札が続く',23,30);
      for(const [i,value] of tags.entries()){
        const x=19+19*i;
        ctx.fillStyle=visited.includes(value)?'#a9cbb5':'#e5e3d5';
        ctx.fillRect(x,61,18,22);
        ctx.fillStyle='#29483c';ctx.fillText(value,x+2,76);
      }
      return;
    }
    function branch(node,x,y,gap){
      if(!node)return;
      for(const [child,offset] of [[node.left,-gap],[node.right,gap]]){
        if(!child)continue;
        ctx.strokeStyle='#526c5d';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+offset,y+35);ctx.stroke();
        branch(child,x+offset,y+35,gap/2);
      }
      ctx.fillStyle=visited.includes(node.value)?'#a9cbb5':'#e5e3d5';
      ctx.beginPath();ctx.arc(x,y,9,0,2*Math.PI);ctx.fill();
      ctx.fillStyle='#29483c';ctx.textAlign='center';ctx.fillText(node.value,x,y+4);
    }
    branch(trees.even,160,20,70);
  });
}
const branch=measurement('15枚の札を枝にかけます。小さな番号は左、大きな番号は右です。番号の順に掛けた木と、真ん中の番号から掛けた木で、最後の札や見つからない札を探してみよう。',
  [['shape','枝への掛け方',{line:'小さい番号から順に掛ける',even:'真ん中の番号から左右に掛ける'}],
    ['target','探す番号',{15:'15の札',16:'16の札'}]],
  row=>{
    const visited=lookup(trees[row.shape],Number(row.target));
    return [['たどった札',visited.join(' → ')],['比べた回数',visited.length+'回'],
      ['結果',visited.at(-1)===Number(row.target)?'札を見つけた':'枝の先に札がない']];
  },
  [{shape:'line',target:15},{shape:'even',target:15},{shape:'line',target:16},{shape:'even',target:16}],treePicture);

function moves(target){
  const priorities=[20,16,12,8,4,3,1,0,target];
  let i=priorities.length-1,count=0;
  while(i>0){
    const parent=Math.floor((i-1)/2);
    if(priorities[parent]>=priorities[i])break;
    [priorities[i],priorities[parent]]=[priorities[parent],priorities[i]];
    count++;i=parent;
  }
  return count;
}
const layouts={slot:'決まった枠から読む',list:'次の札を順にたどる',buckets:'印ごとの棚で探す',queue:'急ぐ荷を上の段へ移す'};
const holdings=measurement('工房の札は四通りに置けます。決まった枠から読む、先頭からたどる、同じ印の棚を読む、急ぐ荷を上へ移す、と仕事を変えて回数を比べよう。',
  [['layout','札の置き方',layouts],['mix','札の条件',{normal:'印が分かれている・急がない荷',busy:'印が同じ棚に集まる・一番急ぐ荷'}]],
  row=>{
    const mixed=row.mix==='busy';
    if(row.layout==='slot')return [['枠を読む回数','1回']];
    if(row.layout==='list')return [['次の札へ移る回数',(tags.indexOf(8))+'回']];
    if(row.layout==='buckets'){
      const bucket=tags.filter(value=>mixed||value%4===15%4);
      return [['印の棚で調べた札',(bucket.indexOf(15)+1)+'枚']];
    }
    return [['荷を親と入れ替えた回数',moves(mixed?30:1)+'回']];
  },
  [{layout:'slot',mix:'normal'},{layout:'list',mix:'normal'},{layout:'buckets',mix:'normal'},
    {layout:'buckets',mix:'busy'},{layout:'queue',mix:'busy'}]);
const trails=measurement('枝で番号を見つけるときは、要る方の枝だけをたどれます。すべての場所を回る場合は、近い場所から回る場合と奥へ進む場合を比べよう。',
  [['rule','回り方',{find:'15の札がある枝を探す',wide:'近い場所から全部回る',deep:'枝の奥から全部回る'}]],
  row=>{
    if(row.rule==='find'){
      const seen=lookup(trees.even,15);
      return [['訪ねた札',seen.join(' → ')],['札の数',seen.length+'枚']];
    }
    const next=[trees.even],seen=[];
    let edges=0;
    while(next.length){
      const node=row.rule==='wide'?next.shift():next.pop();
      seen.push(node.value);
      const children=[node.left,node.right].filter(Boolean);
      edges+=children.length;
      next.push(...(row.rule==='wide'?children:children.reverse()));
    }
    return [['訪ねた札',seen.join(' → ')],['札の数',seen.length+'枚'],['たどった枝',edges+'本']];
  },
  [{rule:'find'},{rule:'wide'},{rule:'deep'}]);
const orchard=changingConditions([branch,holdings,trails]);

const routeCounts=['roads','使うか選ぶ道の数',{20:'20本',30:'30本'}];
const speed=['rate','毎秒確認できる数',{100000:'10万件',1000000:'100万件'}];
const rounded=value=>value.toFixed(2);
function estimate(row){
  const candidates=2**Number(row.roads);
  return {candidates,seconds:candidates/Number(row.rate)};
}
function timing(row){
  const {candidates,seconds}=estimate(row);
  return [['候補',candidates.toLocaleString('en-US')+'件'],['速さを仮定した時間',rounded(seconds)+'秒'],
    ['開門まで',seconds<=60?'1分に収まる':'1分を超える']];
}
const gates=measurement('使う道と使わない道を一つずつ決めた候補を、全部確かめます。毎秒10万件を確かめると仮定します。道が20本と30本の場合に、開門までの1分で終わるか試そう。',
  [routeCounts],row=>timing({...row,rate:100000}),[{roads:20},{roads:30}],
  row=>picture('道の数と、候補を全部確かめる見込みの時間',ctx=>{
    const {seconds}=estimate({...row,rate:100000});
    ctx.fillStyle='#a8cbb9';ctx.fillRect(28,54,235*Math.log10(seconds+1)/4.1,29);
    const edge=28+235*Math.log10(61)/4.1;
    ctx.strokeStyle='#a3583b';ctx.beginPath();ctx.moveTo(edge,43);ctx.lineTo(edge,92);ctx.stroke();
    ctx.fillStyle='#29483c';ctx.fillText('開門まで60秒',edge-42,34);
    ctx.fillText('見積もり '+rounded(seconds)+'秒',29,139);
  }));
const alternatives=measurement('今度は30本から道を選びます。候補を全部調べるか、1分で打ち切るか、管理できる道を20本に絞ってから調べるかを試そう。',
  [['procedure','門が開くまでの調べ方',{all:'30本の組を全部調べる',limited:'30本を残し、1分で打ち切る',smaller:'道を20本に絞って調べる'}]],
  row=>{
    const narrowed=row.procedure==='smaller';
    const candidates=2**(narrowed?20:30);
    const examined=row.procedure==='limited'?Math.min(candidates,60*100000):candidates;
    return [['調べた範囲',examined.toLocaleString('en-US')+' / '+candidates.toLocaleString('en-US')+'件'],
      ['見積もり',rounded(examined/100000)+'秒'],['係に伝えること',narrowed?'外した10本を含む候補は未確認':examined<candidates?'残りの候補は未確認':'30本の候補はすべて調べる']];
  },
  [{procedure:'all'},{procedure:'limited'},{procedure:'smaller'}]);
const tell=measurement('別の道具なら一秒に確かめられる件数が違うかもしれません。道の本数と仮定した速さを変え、開門までの見積もりにどちらが影響するか調べよう。',
  [routeCounts,speed],timing,[{roads:20,rate:100000},{roads:30,rate:100000},{roads:30,rate:1000000}]);
const budget=changingConditions([gates,alternatives,tell]);

export const workshopOrchardAndGateExperiments={
  'workshop-shorten-a-lookup-through-the-orchard':orchard,
  'workshop-plan-an-answer-before-the-gates-open':budget,
};
