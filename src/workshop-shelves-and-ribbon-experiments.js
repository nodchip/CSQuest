import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';
import {lengths as sharedRibbonLengths} from './workshop-ribbon-and-bounds-experiments.js';

function findBook(size,target,bisect=false){
  const checked=[];
  let left=1,right=size;
  while(left<=right){
    const candidate=bisect?Math.floor((left+right)/2):left;
    checked.push(candidate);
    if(candidate===target)break;
    if(candidate<target)left=candidate+1;
    else right=candidate-1;
  }
  return checked;
}

const sizes=['n','棚の本',{4:'4冊',8:'8冊',16:'16冊'}];
const positions=['where','探す本',{first:'先頭',last:'最後',missing:'棚にない本'}];
const targetAt=(size,where)=>({first:1,last:size,missing:size+1})[where];
const countBooks=measurement('棚の番号札を端から一つずつ見ます。棚の大きさと探す本を変え、何を一回と数えるか見習いに示そう。',
  [sizes,positions],
  ({n,where})=>{
    const size=Number(n),target=targetAt(size,where),checked=findBook(size,target);
    return [['番号を確かめた回数',checked.length+'回'],['探した本',checked.at(-1)===target?'見つかった':'棚にはなかった']];
  },
  [{n:4,where:'missing'},{n:8,where:'missing'},{n:8,where:'first'}],
  ({n,where})=>picture('書庫で番号を確かめた本',ctx=>{
    const size=Number(n),checked=findBook(size,targetAt(size,where));
    for(let i=0;i<size;i++){
      const x=27+i%8*39,y=41+Math.floor(i/8)*54;
      ctx.fillStyle=checked.includes(i+1)?'#d3ab74':'#9dbfaa';ctx.fillRect(x,y,29,40);
      ctx.fillStyle='#274337';ctx.fillText(String(i+1),x+8,y+26);
    }
    ctx.fillStyle='#274337';ctx.fillText('番号を見た本 '+checked.length+'冊',27,158);
  }));

const orders={uniform:[1,2,3,4,5,6,7,8],front:[1,1,1,1,1,1,7,8],back:[1,2,8,8,8,8,8,8]};
const averages=measurement('八冊の棚に八件の注文が来ました。一番早く見つかる本と一番手間のかかる本は同じでも、よく頼まれる本が変わると平均はどうなるかな。',
  [['orders','注文の集まり',{uniform:'八冊に一件ずつ',front:'先頭に六件、残りは七番と八番',back:'八番に六件、残りは一番と二番'}]],
  row=>{
    const costs=orders[row.orders].map(target=>findBook(8,target).length);
    return [['この棚で一番少ない回数','1回'],['この棚で一番多い回数','8回'],
      ['八件の平均',costs.reduce((sum,cost)=>sum+cost,0)/costs.length+'回']];
  },
  [{orders:'uniform'},{orders:'front'},{orders:'back'}]);

const bounds=measurement('棚にない本を、端からずっと探します。「棚の冊数」と「冊数どうしを掛けた数」を実際の回数と比べ、どちらの見積もりに余裕があるか見よう。',
  [sizes],
  ({n})=>{
    const size=Number(n),count=findBook(size,size+1).length;
    return [['棚にない本を探した回数',count+'回'],['冊数で見積もった差',(size-count)+'回'],
      ['冊数を二つ掛け合わせた見積もりの差',(size*size-count)+'回']];
  },
  [{n:4},{n:8},{n:16}]);

const keepRows=measurement('赤、青、金の帯二本から、同じ順で取れる色を数えます。長さだけを知りたい場合と、模様をたどるために記録を残す場合で机を比べよう。',
  [['keep','机に残す記録',{all:'表を全部残す',last:'新しい二行だけ残す'}]],
  ({keep})=>{
    const first=['赤','青','金','青'],second=['青','赤','金','青'];
    const {length,grid}=sharedRibbonLengths(first,second,keep==='all');
    return [['両方から選べる最長の長さ',length+'色'],['机に必要な場所',(grid?.length??2)*(second.length+1)+'マス'],
      ['模様をたどるための行',grid?'すべて残る':'前の行は数え直しが必要']];
  },
  [{keep:'all'},{keep:'last'}]);

const clock=measurement('番号順の棚にない本を探します。端から一冊ずつ調べる場合と、真ん中から半分ずつ絞る場合を試そう。模型では、番号札が読みやすい棚なら一冊に一拍、薄暗い棚なら一冊に三拍かかります。',
  [['method','探し方',{line:'端から順番に',halve:'真ん中で半分に絞る'}],
    ['speed','番号を一度見る手間',{1:'一拍',3:'三拍'}]],
  ({method,speed})=>{
    const count=findBook(16,17,method==='halve').length;
    return [['番号を確かめた回数',count+'回'],['模型の時計',count*Number(speed)+'拍']];
  },
  [{method:'line',speed:1},{method:'halve',speed:1},{method:'halve',speed:3}]);

const deadline=measurement('道を一つずつ、通るか通らないか選び、組み合わせを全部調べます。一秒に十万通りを見られると仮定します。道の数を変え、一分で調べ切れるか確かめよう。',
  [['paths','候補の道',{20:'20本',22:'22本',30:'30本'}]],
  ({paths})=>{
    const combinations=2**Number(paths),seconds=Math.ceil(combinations/100000);
    return [['すべての組み合わせ',combinations+'通り'],['調べ終えるまでの見積もり',seconds+'秒'],
      ['一分の締切',seconds<=60?'間に合う':'間に合わない']];
  },
  [{paths:20},{paths:22},{paths:30}]);

const pairs={same:['青赤','青赤'],reverse:['青赤','赤青'],short:['赤青赤','赤青'],blank:['',''],long:['青赤青赤','青赤青赤']};
const pairLabels={same:'青赤｜青赤',reverse:'青赤｜赤青',short:'赤青赤｜赤青',blank:'両側とも模様なし',long:'青赤青赤｜青赤青赤'};
const seals=['seal','使う型',{colors:'左右とも青と赤なら通す',copy:'左を同じ順で右に写す',mirror:'左を逆の順で右に写す'}];
function compareRibbon(pair,seal){
  const [left,right]=pairs[pair];
  const expected=seal==='mirror'?[...left].reverse().join(''):left;
  if(seal==='colors')return [['結果','左右とも使える色']];
  const different=[...expected].findIndex((mark,index)=>index<right.length&&mark!==right[index]);
  if(different!==-1)return [['結果',(different+1)+'番目の色が合わない']];
  if(expected.length!==right.length)return [['結果','左右で長さが違う']];
  return [['結果',expected.length?'すべての色が順に合う':'空の模様どうしで合う']];
}
const labelsFor=ids=>Object.fromEntries(ids.map(id=>[id,pairLabels[id]]));
const ribbonRules=measurement('中央の結び目で模様を分けます。左右とも使える色なら通す型と、左と同じ模様が右にあるときだけ通す型を試してね。',
  [['pair','合わせる帯',labelsFor(['same','reverse'])],seals],
  ({pair,seal})=>compareRibbon(pair,seal),
  [{pair:'reverse',seal:'colors'},{pair:'reverse',seal:'copy'},{pair:'same',seal:'copy'}],
  ({pair,seal})=>picture('選んだ型と帯の左右の模様',ctx=>{
    ctx.fillStyle='#274337';ctx.fillText(seals[2][seal],26,35);
    for(const [side,marks] of pairs[pair].entries()){
      for(const [index,mark] of [...marks].entries()){
        const x=42+side*159+index*35;
        ctx.fillStyle=mark==='青'?'#8cb6cc':'#d29580';ctx.fillRect(x,63,29,37);
        ctx.fillStyle='#274337';ctx.fillText(mark,x+6,85);
      }
    }
    ctx.fillText(compareRibbon(pair,seal)[0][1],25,139);
  }));
const edges=measurement('左と同じ順かを見ます。右の方が短い帯と、どちらにも模様のない帯を入れ、どう照らし合わせるか見よう。',
  [['pair','合わせる帯',labelsFor(['short','blank','long'])]],
  ({pair})=>compareRibbon(pair,'copy'),
  [{pair:'short'},{pair:'blank'},{pair:'long'}]);
const reverseRibbon=measurement('鏡の型は、左で最後に見た色から順に右と比べます。同じ順の型と鏡の型を替え、二本の見本がどちらで通るか確かめよう。',
  [['pair','合わせる帯',labelsFor(['same','reverse'])],['seal','使う型',{copy:seals[2].copy,mirror:seals[2].mirror}]],
  ({pair,seal})=>compareRibbon(pair,seal),
  [{pair:'same',seal:'copy'},{pair:'same',seal:'mirror'},{pair:'reverse',seal:'copy'},{pair:'reverse',seal:'mirror'}]);

export const workshopShelvesAndRibbonExperiments={
  'workshop-teach-the-apprentices-how-to-estimate-work':changingConditions([countBooks,averages,bounds,keepRows,clock,deadline]),
  'workshop-tell-exactly-which-half-the-pattern-remembers':changingConditions([ribbonRules,edges,reverseRibbon]),
};
