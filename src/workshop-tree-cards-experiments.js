import {playEvents} from './workshop-measurements.js';
import {avlBalanced,avlHeight,avlInsert,avlRotate} from './avl-rotations.js';
import {heapExpected} from './min-heap.js';
import {redBlackVerify} from './red-black-repair.js';

const build=keys=>keys.reduce(avlInsert,null);
const orderedKeys=node=>node?[...orderedKeys(node.left),node.key,...orderedKeys(node.right)]:[];
const joinKeys=keys=>keys.join('、');
const sorted=keys=>keys.every((key,i)=>i===0||keys[i-1]<key);
const source=build([30,10,40,35,50]);
const search={
  prompt:'35の札を探します。30から左へ進むとどうなるかな。最初に戻り、札の大小を頼りに35までたどろう。',
  controls:{left:'左の枝へ進む',right:'右の枝へ進む',inspect:'今の枝に35があるか確かめる',reset:'30の札へ戻る'},
  start:()=>({node:source,route:[30],checked:false}),
  send(s,a){
    if(a==='reset')return search.start();
    if(a==='inspect')return {...s,checked:true,note:'今いる枝の札を調べた。'};
    const node=s.node?.[a]??null;
    return {node,route:[...s.route,node?.key??'枝の端'],checked:false,note:'枝をたどった。'};
  },
  read:s=>[['たどった札',joinKeys(s.route)],['今の札',String(s.node?.key??'なし')],
    ['今の枝',!s.checked?'未確認':s.node?.key===35?'35を見つけた':'35はここにない']],
  checks:{'30から左に進んだ札に35はないと確かめる':s=>s.checked&&s.route[1]===10,
    '30から右、40から左へ進んで35を見つける':s=>s.checked&&s.node?.key===35},
};
function removeLeaf(node,key){
  if(node.key===key)return null;
  return key<node.key?{...node,left:removeLeaf(node.left,key)}:{...node,right:removeLeaf(node.right,key)};
}
const replace={
  prompt:'一番上の30を外します。右の枝から50を移した時と35を移した時で、残った札の並びを比べよう。',
  controls:{large:'50を元の場所から外し、一番上へ移す',small:'35を元の場所から外し、一番上へ移す',reset:'30が一番上の木へ戻す'},
  start:()=>({tree:source,moved:false}),
  send(s,a){
    if(a==='reset')return replace.start();
    const key=a==='large'?50:35;
    return {tree:{key,left:source.left,right:removeLeaf(source.right,key)},moved:true,note:key+'を元の場所から上へ移した。'};
  },
  read:s=>{
    const keys=orderedKeys(s.tree);
    return [['上の札',String(s.tree.key)],['左から読んだ札',joinKeys(keys)],
      ['札の並び',sorted(keys)?'小さい札から並んでいる':'小さい札が右に残った']];
  },
  checks:{'50を移すと右に小さい札が残る':s=>s.moved&&s.tree.key===50&&!sorted(orderedKeys(s.tree)),
    '35を移すと四枚を小さい順にたどれる':s=>s.moved&&s.tree.key===35&&orderedKeys(s.tree).join()==='10,35,40,50'},
};
const ranges={first:[7,15],middle:[28,33],last:[48,56]};
const rangeLabels={first:'最初',middle:'真ん中',last:'最後'};
const split={
  prompt:'木枠に20と40の区切り札があります。33を探します。枝の先の札を読んで、最後と真ん中の枝を比べよう。',
  controls:Object.fromEntries(Object.entries(rangeLabels).map(([id,label])=>[id,label+'の枝をたどる'])),
  start:()=>({branch:null,result:null}),
  send:(_,branch)=>({branch,result:ranges[branch].includes(33),note:'区切り札の間にある枝をたどった。'}),
  read:s=>[['区切り札','20と40'],['たどった枝',rangeLabels[s.branch]??'未選択'],
    ['枝にある札',s.branch?joinKeys(ranges[s.branch]):'未確認'],
    ['その枝',s.result===null?'未確認':s.result?'33を見つけた':'33を見つけられない']],
  checks:{'最後の枝では33が見つからない':s=>s.branch==='last'&&s.result===false,
    '20と40の間の枝で33を見つける':s=>s.branch==='middle'&&s.result},
};

const lean=build([30,20,10]);
const height={
  prompt:'30、20、10が左へ続いています。高さと札の順を確かめてから、上の札を右へ回して20を一番上に移そう。',
  controls:{inspect:'枝の高さと札の順を調べる',rotate:'上の札を右の枝へ回す',reset:'札が左へ続く木に戻す'},
  start:()=>({tree:lean,checked:false}),
  send(s,a){
    if(a==='reset')return height.start();
    if(a==='inspect')return {...s,checked:true,note:'左右の高さと札の順を調べた。'};
    if(!s.tree.left)return {...s,note:'左に移す札はもうない。'};
    return {tree:avlRotate(s.tree,s.tree.key,'right'),checked:false,note:'上の札を右の枝へ移した。'};
  },
  read:s=>[['一番上の札',String(s.tree.key)],['左から読んだ札',joinKeys(orderedKeys(s.tree))],
    ['上の左右の高さ',s.checked?avlHeight(s.tree.left)+'段と'+avlHeight(s.tree.right)+'段':'未確認'],
    ['すべての枝の高さ',s.checked?(avlBalanced(s.tree)?'差は1段まで':'差が2段以上ある'):'未確認']],
  checks:{'左へ続く木の高さの差を調べる':s=>s.checked&&s.tree.key===30&&!avlBalanced(s.tree),
    '20を上へ回し、大小と高さの決まりを守る':s=>s.checked&&s.tree.key===20&&avlBalanced(s.tree)&&sorted(orderedKeys(s.tree))},
};
const originalColors={
  top:{key:20,parent:null,left:'left',right:'right',color:'red'},
  left:{key:10,parent:'top',left:null,right:null,color:'red'},
  right:{key:30,parent:'top',left:null,right:null,color:'red'},
};
const colored={
  prompt:'すべて赤の札から始めます。上を黒にしてから左も黒にすると、端までの黒の数はそろうかな。左右の子を同じ赤にして確かめよう。',
  controls:{top:'一番上の札の色を替える',left:'左の札の色を替える',right:'右の札の色を替える',inspect:'赤の並びと黒の数を調べる',reset:'全部赤に戻す'},
  start:()=>({nodes:originalColors,result:null}),
  send(s,a){
    if(a==='reset')return colored.start();
    if(a==='inspect')return {...s,result:redBlackVerify(s.nodes,'top'),note:'赤が続く所と、端までの黒の数を調べた。'};
    const node=s.nodes[a],color=node.color==='red'?'black':'red';
    return {nodes:{...s.nodes,[a]:{...node,color}},result:null,note:'札の色を替えた。'};
  },
  read:s=>[['上・左・右の札',Object.values(s.nodes).map(node=>node.color==='red'?'赤':'黒').join('、')],
    ['赤の連続',s.result?(s.result.redSafe?'なし':'あり'):'未確認'],
    ['端までの黒の数',s.result?(s.result.blackHeight===null?'そろわない':'そろう'):'未確認']],
  checks:{'すべて赤の時、赤い札が連続することを調べる':s=>s.result?.redSafe===false,
    '赤が続かなくても、黒の数が左右で異なる場合を調べる':s=>s.result?.redSafe&&s.result.blackHeight===null,
    '上を黒、左右を赤にし、両方の決まりを確かめる':s=>s.result?.rootBlack&&s.result.redSafe&&s.result.blackHeight!==null},
};
const parentOrder=heap=>heap.every((value,i)=>i===0||heap[Math.floor((i-1)/2)]<=value);
const urgent={
  prompt:'親が子より大きくならないように並べます。一番上の2を取り、最後の札を上に置くと、決まりは守られるかな。二人の子のうち小さい方を上げ、残りも直そう。',
  controls:{take:'一番上の札を取り、最後の札を上に移す',swapLeft:'上の札と左の子を取り替える',
    swapRight:'上の札と右の子を取り替える',swapChild:'移った札を小さい方の子と取り替える',
    inspect:'すべての親子の数を調べる',reset:'最初の札に戻す'},
  start:()=>({heap:[2,7,4,9,8,5,6],focus:null,taken:null,checked:false}),
  send(s,a){
    if(a==='reset')return urgent.start();
    if(a==='inspect')return {...s,checked:true,note:'各親とその子の数を見比べた。'};
    if(a==='take')return s.taken===null?{heap:[s.heap.at(-1),...s.heap.slice(1,-1)],focus:0,taken:s.heap[0],checked:false,note:'最後の札を上に移した。'}:
      {...s,note:'上の札はもう取り出した。'};
    if(s.focus===null)return {...s,note:'まず上の札を取り出そう。'};
    const i=a==='swapChild'?s.focus:0;
    const j=a==='swapChild'?heapExpected({...s,id:'extract',phase:'swap'}):a==='swapLeft'?1:2;
    if(j===null)return {...s,note:'この札の下は決まりを守っている。'};
    const heap=s.heap.slice();
    [heap[i],heap[j]]=[heap[j],heap[i]];
    return {...s,heap,focus:j,checked:false,note:'親と子の札を交換した。'};
  },
  read:s=>[['取り出した札',String(s.taken??'まだない')],['上から並べた札',joinKeys(s.heap)],
    ['親子の数',s.checked?(parentOrder(s.heap)?'決まりを守る':'決まりが崩れている'):'未確認']],
  checks:{'一番上を取った後で親子の並びが崩れることを確かめる':s=>s.taken===2&&s.checked&&!parentOrder(s.heap),
    '小さい子を上げ、残る札の親子すべてで決まりを守る':s=>s.taken===2&&s.checked&&parentOrder(s.heap)},
};

export const workshopTreeCardsExperiments={
  'workshop-choose-the-branch-and-replace-a-tree-root':playEvents([search,replace,split]),
  'workshop-choose-what-a-balanced-tree-must-keep-true':playEvents([height,colored,urgent]),
};
