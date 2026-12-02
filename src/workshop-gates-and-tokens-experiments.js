import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const gates=['西','南','北','東'];
const roles=['西南','南北','北東'];
const orders={walk:['西','南','北','東'],repeat:['西','南','西','東'],jump:['西','北','南','東']};
const hasEdge=(edges,a,b)=>edges.includes(a+b)||edges.includes(b+a);
function inspect(order,edges){
  if(order.length!==gates.length||new Set(order).size!==gates.length)return '一度ずつ通っていない';
  for(let i=1;i<order.length;i++){
    if(!hasEdge(edges,order[i-1],order[i]))return order[i-1]+'から'+order[i]+'へは道がない';
  }
  return '四つの門を一度ずつ通れる';
}
const check=measurement('門を回る順が三枚の札に書いてあります。門が重なっていないか、次の門まで道があるか確かめよう。',
  [['route','門を回る順',Object.fromEntries(Object.entries(orders).map(([id,order])=>[id,order.join(' → ')]))]],
  row=>[['順の確かめ',inspect(orders[row.route],roles)]],
  [{route:'walk'},{route:'repeat'},{route:'jump'}],
  row=>picture('四つの門と、順にたどった区間',ctx=>{
    ctx.strokeStyle='#82977c';ctx.beginPath();ctx.moveTo(36,78);ctx.lineTo(284,78);ctx.stroke();
    const order=orders[row.route];
    for(const [i,gate] of gates.entries()){
      const x=36+i*82;
      ctx.fillStyle='#c6dccf';ctx.fillRect(x-19,46,38,63);
      ctx.fillStyle='#29483c';ctx.textAlign='center';
      ctx.fillText(gate,x,72);
      ctx.fillText(order.flatMap((g,j)=>g===gate?[j+1]:[]).join('・')||'なし',x,94);
    }
    ctx.fillText(inspect(order,roles),160,144,270);
  }));
function permutations(items){
  if(!items.length)return [[]];
  return items.flatMap((value,i)=>permutations(items.filter((_,j)=>i!==j)).map(rest=>[value,...rest]));
}
const maps={open:roles,closed:['西南','北東']};
const searches=measurement('道を一本閉じます。順を一枚だけ確かめた結果と、四つの門を回る順をすべて調べた結果を比べよう。',
  [['map','地図',{open:'南と北の道が通れる',closed:'南と北の道がふさがっている'}],
    ['procedure','確かめる範囲',{given:'渡された順を一枚見る',all:'回る順をすべて見る'}]],
  row=>{
    const candidates=row.procedure==='given'?[orders.walk]:permutations(gates);
    const valid=candidates.filter(order=>inspect(order,maps[row.map])==='四つの門を一度ずつ通れる');
    return [['確かめた順',candidates.length+'通り'],['通れる順',valid.length+'通り'],
      ['この調べ方で分かること',valid.length?'通れる順がある':row.procedure==='given'?'この札の順は通れない':'地図のどの順でも通れない']];
  },
  [{map:'open',procedure:'given'},{map:'open',procedure:'all'},{map:'closed',procedure:'given'},{map:'closed',procedure:'all'}]);
const proof=measurement('学院の係は、別の問いを同じ答えになるよう地図の問いに写す方法を調べています。写し方と、地図の問いを解く手順について、何が確かめられたら元の問いも早く解けるか見てみよう。',
  [['scope','写す方法で確かめたこと',{examples:'手元の例だけ',all:'元のどの問いでも答えが保たれ、手間も抑えられる'}],
    ['solver','地図の問いで確かめたこと',{check:'渡された順を早く確かめられる',decide:'順があるかどうかも早く決められると仮定する'}]],
  row=>{
    const result=row.scope==='examples'?'ほかの問いでも写せるかは未確認':row.solver==='check'?'早く解けるかはまだ分からない':'写してから早く解ける、という仮定がそろった';
    return [['元の問いについて',result]];
  },
  [{scope:'examples',solver:'decide'},{scope:'all',solver:'check'},{scope:'all',solver:'decide'}]);
const trails=changingConditions([check,searches,proof]);

const groups=[['火','風','水'],['!火','風','土'],['!風','!水','土']];
const meaning=tag=>tag.startsWith('!')?tag.slice(1)+'を使わない':tag+'を使う';
const sign=tag=>tag.startsWith('!')?tag.slice(1):tag;
function tokens(sets){
  return sets.flatMap((tags,group)=>tags.map(tag=>({group,tag})));
}
function conflict(first,second,rule){
  const same=first.group===second.group;
  return same||(rule==='strict'&&sign(first.tag)===sign(second.tag)&&first.tag!==second.tag);
}
function graph(sets,rule){
  const cards=tokens(sets);
  return cards.flatMap((card,i)=>cards.slice(i+1).filter(other=>conflict(card,other,rule)).map(other=>[card,other]));
}
const drawing=measurement('組ごとに印の札を並べます。同じ組の札を二枚取ったり、同じ印を使う札と使わない札を取ったりできないよう、同時に取れない二枚をひもで結ぼう。',
  [['rule','結ぶ札',{group:'同じ組にある札だけ',strict:'同じ組と、同じ印で反対の札'}]],
  row=>{
    const edges=graph(groups,row.rule);
    return [['ひも',edges.length+'本'],['火の札と火を使わない札',edges.some(pair=>pair[0].tag==='火'&&pair[1].tag==='!火')?'結ばれた':'結ばれていない']];
  },
  [{rule:'group'},{rule:'strict'}],
  row=>picture('札と、同時には取れない二枚を結ぶひも',ctx=>{
    const points=new Map(tokens(groups).map(card=>[card.group+card.tag,[43+111*card.group,30+48*groups[card.group].indexOf(card.tag)]]));
    for(const [a,b] of graph(groups,row.rule)){
      const [x,y]=points.get(a.group+a.tag),[sx,sy]=points.get(b.group+b.tag);
      ctx.strokeStyle=a.group===b.group?'#8b9a80':'#ae735b';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(sx,sy);ctx.stroke();
    }
    for(const {group,tag} of tokens(groups)){
      const [x,y]=points.get(group+tag);
      ctx.fillStyle='#d0dfd3';ctx.fillRect(x-30,y-11,76,21);
      ctx.fillStyle='#29483c';ctx.fillText(meaning(tag),x-26,y+4,72);
    }
  }));
const choices=groups.map((group,i)=>[String(i),'第'+(i+1)+'組',Object.fromEntries(group.map(tag=>[tag,meaning(tag)]))]);
const choose=measurement('各組から一枚ずつ取ります。ひもで結ばれた札があれば、どこが食い違うか確かめよう。食い違いがなければ、三組に共通して使える決まりができます。',
  Object.values(choices),
  row=>{
    const cards=[0,1,2].map(group=>({group,tag:row[group]}));
    const pair=cards.flatMap((card,i)=>cards.slice(i+1).filter(other=>conflict(card,other,'strict')).map(other=>[card,other]))[0];
    return [['集めた札',cards.map(card=>meaning(card.tag)).join('、')],
      ['結果',pair?meaning(pair[0].tag)+'札と'+meaning(pair[1].tag)+'札が食い違う':'三組で同じ決まりを使える']];
  },
  [{0:'火',1:'!火',2:'土'},{0:'火',1:'風',2:'土'},{0:'風',1:'土',2:'!風'}]);
const blocked=[['火','火','火'],['!火','!火','!火'],['風','水','土']];
function permitted(sets){
  const signs=[...new Set(sets.flat().map(sign))];
  return Array.from({length:2**signs.length},(_,i)=>i).some(mask=>sets.every(group=>group.some(tag=>{
    const active=Boolean(mask&(1<<signs.indexOf(sign(tag))));
    return active!==tag.startsWith('!');
  })));
}
function selectable(sets,rule){
  return sets[0].some(a=>sets[1].some(b=>sets[2].some(c=>{
    const cards=[a,b,c].map((tag,group)=>({tag,group}));
    return cards.every((card,i)=>cards.slice(i+1).every(other=>!conflict(card,other,rule)));
  })));
}
const compare=measurement('今度は、札に書いた決まりを全組で守れる場合と、火の印で食い違う場合を試します。もとの組でできることと、ひもを結んだあとに札を選べるかを比べてね。',
  [['case','組の決まり',{possible:'火と風と土を選べる組',blocked:'一組目と二組目で火が食い違う組'}],
    ['rule','ひもの結び方',{strict:'同じ組と反対の印を結ぶ',group:'同じ組だけ結ぶ'}]],
  row=>{
    const sets=row.case==='possible'?groups:blocked;
    const yes=permitted(sets),selected=selectable(sets,row.rule);
    return [['元の決まり',yes?'守れる':'守れない'],['ひもで結ばれていない三枚',selected?'取れる':'取れない'],
      ['置き換えた答え',yes===selected?'この例では答えがそろった':'この例では答えが変わった']];
  },
  [{case:'possible',rule:'strict'},{case:'blocked',rule:'strict'},{case:'blocked',rule:'group'}]);
const clauses=changingConditions([drawing,choose,compare]);

export const workshopGatesAndTokensExperiments={
  'workshop-verify-a-trail-without-searching-for-one':trails,
  'workshop-turn-clause-tokens-into-a-graph-puzzle':clauses,
};
