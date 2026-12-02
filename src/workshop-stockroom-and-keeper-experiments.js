import {avlInsert} from './avl-rotations.js';
import {playEvents} from './workshop-measurements.js';

const labelCards=[['灯芯',3],['紐',2],['蝋',5]];
const lookup={
  prompt:'二番目の品名と、灯芯の数と、蝋の印があるかを知りたい人がいます。同じ控えから、それぞれの返事を出そう。',
  controls:{position:'控えの二番目の札を読む',lookup:'灯芯の名で数を探す',presence:'蝋の印があるか確かめる'},
  start:()=>({answers:{}}),
  send(s,action){
    const results={position:()=>labelCards[1][0],lookup:()=>new Map(labelCards).get('灯芯')+'個',
      presence:()=>new Set(labelCards.map(([name])=>name)).has('蝋')?'あり':'なし'};
    return {answers:{...s.answers,[action]:results[action]()},note:'求められた答えを一つ出した。'};
  },
  read:s=>[['位置から読んだ札',s.answers.position??'未確認'],['品名から読んだ数',s.answers.lookup??'未確認'],['蝋の印',s.answers.presence??'未確認']],
  checks:{'位置から二番目の紐を読む':s=>s.answers.position==='紐','品名から灯芯の数を読む':s=>s.answers.lookup==='3個',
    '種類の印で蝋があることを読む':s=>s.answers.presence==='あり'},
};

const incoming=['青','金','赤'];
const priority=['金','青','赤'];
const lastFirst='最後に来た札',firstFirst='先に来た札',urgentFirst='いちばん急ぐ札';
const sequence={
  prompt:'青、金、赤の順に札が届きます。急ぐ順の先頭は金です。三つの決まりを切り替えて、最初に出る札と残る札を比べよう。',
  controls:{stack:lastFirst+'から取る',queue:firstFirst+'から取る',priority:urgentFirst+'から取る',take:'決まりに従って札を一枚取り出す'},
  start:()=>({mode:'stack',remaining:incoming,taken:null}),
  send(s,action){
    if(action!=='take')return {...sequence.start(),mode:action,note:'三枚を戻し、取り出す決まりを変えた。'};
    if(!s.remaining.length)return {...s,note:'札はもう残っていない。'};
    const first=s.mode==='queue'?s.remaining[0]:s.mode==='stack'?s.remaining.at(-1):priority.find(card=>s.remaining.includes(card));
    return {...s,remaining:s.remaining.filter(card=>card!==first),taken:first,note:first+'の札を取り出した。'};
  },
  read:s=>[['取り出す決まり',{stack:lastFirst,queue:firstFirst,priority:urgentFirst}[s.mode]],['取り出した札',s.taken??'まだない'],
    ['残った札',s.remaining.join('、')||'なし']],
  checks:{'最後に来た赤を取り出す':s=>s.mode==='stack'&&s.remaining.length===2&&s.taken==='赤',
    '先に来た青を取り出す':s=>s.mode==='queue'&&s.remaining.length===2&&s.taken==='青',
    '最も急ぐ金を取り出す':s=>s.mode==='priority'&&s.remaining.length===2&&s.taken==='金'},
};
const shapes={
  prompt:'青の札をひもから外し、木の枝先の4を取り、入口から塔への道を加えよう。つながりと並びがどう変わったか見よう。',
  controls:{unlink:'ひもの青を外し、赤と金をつなぐ',cut:'木の枝先から4を外す',add:'入口から塔への片道を加える',reset:'最初のつながりに戻す'},
  start:()=>({links:{赤:'青',青:'金',金:null},tree:{left:1,top:2,right:{key:3,next:4}},roads:['井戸']}),
  send(s,a){
    if(a==='reset')return shapes.start();
    if(a==='unlink')return {...s,links:{赤:s.links.青??'金',金:null},note:'青を越えるように赤のひもを結び直した。'};
    if(a==='cut')return {...s,tree:{...s.tree,right:{...s.tree.right,next:null}},note:'右の枝先の4を外した。'};
    return {...s,roads:[...new Set([...s.roads,'塔'])],note:'入口に新しい行き先を加えた。'};
  },
  read:s=>{
    const cards=[];
    for(let card='赤';card!==null;card=s.links[card])cards.push(card);
    const keys=[s.tree.left,s.tree.top,s.tree.right.key,s.tree.right.next].filter(key=>key!==null);
    return [['ひもの並び',cards.join(' → ')],['木の並び',keys.join('、')],['入口からの道',s.roads.join('、')]];
  },
  checks:{'青を外し、赤から金へ続くようにする':s=>s.links.赤==='金',
    '枝先を外しても木の三枚は大小の順で残る':s=>s.tree.right.next===null,
    '入口の行き先に塔を足す':s=>s.roads.includes('塔')},
};
const records={
  prompt:'灯芯が3個あります。品名と数を二つの置き方で読みましょう。次に4個を頼まれた時と2個を頼まれた時を比べます。',
  controls:{field:'名前の欄から品名を読む',slot:'二番目の欄から個数を読む',tooMuch:'灯芯を4個取り置く',
    reserve:'灯芯を2個取り置く',reset:'灯芯が3個ある時に戻る'},
  start:()=>({record:{name:'灯芯',count:3},tuple:null,field:null,reported:null}),
  send(s,a){
    if(a==='reset')return records.start();
    if(a==='field')return {...s,field:s.record.name,note:'品名を読んだ。'};
    if(a==='slot')return {...s,tuple:[s.record.name,s.record.count],note:'二番目の数を読んだ。'};
    const count=a==='tooMuch'?4:2;
    if(s.record.count<count)return {...s,reported:'rejected',note:'取り置ける数を超えている。'};
    return {...s,record:{...s.record,count:s.record.count-count},reported:'reserved',note:count+'個を取り置いた。'};
  },
  read:s=>[['品名の欄',s.field??'未確認'],['二番目の欄',s.tuple?s.tuple[1]+'個':'未確認'],
    ['残った数',s.record.count+'個'],['今の様子',s.note??'取り置きの依頼を待っている。']],
  checks:{'品名の欄を指定して灯芯と読む':s=>s.field==='灯芯',
    '二番目の欄を指定して3個と読む':s=>s.tuple?.[1]===3,
    '在庫より多い取り置きを断る':s=>s.reported==='rejected'&&s.record.count===3,
    '在庫の範囲で2個取り置く':s=>s.reported==='reserved'&&s.record.count===1},
};

const numeric=[1,3,5,7,9];
const numericTree=[5,3,7,1,9].reduce(avlInsert,null);
const needs={
  prompt:'3から7までの札、4を途中に入れる場合、名前で「泉」を探す場合を試そう。結果と動かす札の数を見よう。',
  controls:{range:'番号3から7までの札を読む',insert:'間に番号4の札を足す',key:'泉の名で番号を探す'},
  start:()=>({kind:null,value:null}),
  send(_,kind){
    if(kind==='range')return {kind,value:numeric.filter(value=>value>=3&&value<=7),note:'範囲の札を読んだ。'};
    if(kind==='key')return {kind,value:new Map([['入口',1],['泉',7],['森',9]]).get('泉'),note:'名から番号を調べた。'};
    const index=numeric.findIndex(value=>value>4);
    const tree=avlInsert(numericTree,4);
    const trail=[];
    for(let node=tree;node;node=4<node.key?node.left:node.right){
      trail.push(node.key);
      if(node.key===4)break;
    }
    return {kind,value:[...numeric.slice(0,index),4,...numeric.slice(index)],moved:numeric.length-index,trail,note:'後ろの札をずらして4を入れた。'};
  },
  read:s=>[['元の札',numeric.join('、')],...(s.kind==='range'?[['範囲に入った札',s.value.join('、')]]:
    s.kind==='key'?[['品名が合う札',String(s.value)]]:
    s.kind==='insert'?[['動かした札',s.moved+'枚'],['入れた後',s.value.join('、')],['木の枝で置いた場所',s.trail.join(' → ')]]:[['結果','未確認']])],
  checks:{'先頭と末尾の範囲内の札を読む':s=>s.kind==='range'&&s.value.join()==='3,5,7',
    '番号4を間に差し込むために動く札を数える':s=>s.kind==='insert'&&s.moved===3,
    '泉の札を名前で探す':s=>s.kind==='key'&&s.value===7},
};
const plans={existing:[2,2,1],new:[4,3,2]};
const tasks=['setup','test','handoff'];
const handover={
  prompt:'開館まであと8刻です。手元の帳面と新しい帳面で、用意、動きの確認、次の係への引き継ぎを順に進めよう。',
  controls:{existing:'使い慣れた帳面を選ぶ',new:'新しい帳面を作る',setup:'帳面を用意する',test:'帳面を試す',
    handoff:'次の係に使い方を伝える'},
  start:()=>({plan:'existing',completed:0,time:0}),
  send(s,a){
    if(a==='existing'||a==='new')return {...handover.start(),plan:a,note:'開館前の段取りを決めた。'};
    if(tasks[s.completed]!==a)return {...s,note:'用意、確認、引き継ぎの順に進めよう。'};
    return {...s,time:s.time+plans[s.plan][s.completed],completed:s.completed+1,note:'一つの準備を済ませた。'};
  },
  read:s=>[['帳面',s.plan==='existing'?'手元の帳面':'新しい帳面'],['済んだ準備',s.completed+'件'],['経過',s.time+'刻'],
    ['引き継ぎまで',s.completed===3?s.time+'刻':'まだかかる'],['開館に間に合うか',
      s.completed===3?(s.time<=8?'間に合う':'遅れる'):'準備中']],
  checks:{'手元の帳面を期限までに渡す':s=>s.plan==='existing'&&s.completed===3&&s.time<=8,
    '新しい帳面の準備を通して、期限を過ぎることを調べる':s=>s.plan==='new'&&s.completed===3&&s.time>8},
};

const contents={ties:[2,2,1],near:[1,2,4,3,5],reverse:[5,4,3,2,1]};
function orderCards(list,mode){
  const rows=list.map((key,id)=>({key,id}));
  let comparisons=0;
  const higher=(a,b)=>{comparisons++;return a.key>b.key;};
  for(let i=mode==='swap'?0:1;i<rows.length;i++){
    if(mode==='swap'){
      let smallest=i;
      for(let j=i+1;j<rows.length;j++)if(higher(rows[smallest],rows[j]))smallest=j;
      [rows[i],rows[smallest]]=[rows[smallest],rows[i]];
      continue;
    }
    const card=rows[i];
    let at=i;
    while(at>0&&higher(rows[at-1],card)){
      rows[at]=rows[at-1];
      at--;
    }
    rows[at]=card;
  }
  return {rows,comparisons,stable:rows.filter(row=>row.key===2).map(row=>row.id).join()==='0,1'};
}
const cardMark=(kind,key,id)=>kind==='ties'&&key===2?key+(id===0?'（先）':'（後）'):key;
const testCards={
  prompt:'同じ番号の二枚は届いた順を守ります。小さい札を選んで交換する方法と合う位置に差し込む方法を試し、その後はほぼ順に並ぶ札と逆順の札で差し込みを試そう。',
  controls:{ties:'同じ番号が入った束',near:'ほぼ順に並んだ束',reverse:'逆順に並んだ束',swap:'一番小さい札と交換する',
    insert:'合う位置に一枚ずつ差し込む',sort:'選んだ手順で札を並べる'},
  start:()=>({kind:'ties',mode:'swap',result:null}),
  send(s,a){
    if(a==='sort')return {...s,result:orderCards(contents[s.kind],s.mode),note:'見比べた回数と並んだ札を数えた。'};
    return {...s,[Object.hasOwn(contents,a)?'kind':'mode']:a,result:null,note:'札の束か並べ方を変更した。'};
  },
  read:s=>[['届いた札',contents[s.kind].map((key,id)=>cardMark(s.kind,key,id)).join('、')],['並べ方',s.mode==='swap'?'小さい札と交換':'合う位置に差し込む'],
    ...(s.result?[['並べた札',s.result.rows.map(({key,id})=>cardMark(s.kind,key,id)).join('、')],['見比べた回数',s.result.comparisons+'回'],
      ...(s.kind==='ties'?[['同じ番号の順',s.result.stable?'元のまま':'逆になった']]:[])]:[])],
  checks:{'交換で同じ数字の札の順が逆になることを確かめる':s=>s.kind==='ties'&&s.mode==='swap'&&s.result?.stable===false,
    '差し込みで同じ番号の順が残ることを確かめる':s=>s.kind==='ties'&&s.mode==='insert'&&s.result?.stable,
    'ほぼ並んだ札を差し込む比較回数を数える':s=>s.kind==='near'&&s.mode==='insert'&&s.result?.comparisons===5,
    '逆順の札を差し込む比較回数を数える':s=>s.kind==='reverse'&&s.mode==='insert'&&s.result?.comparisons===10},
};

export const workshopStockroomAndKeeperExperiments={
  'workshop-choose-a-structure-and-follow-what-its-operations-change':playEvents([lookup,sequence,shapes,records]),
  'workshop-pick-an-archive-design-the-next-keeper-can-maintain':playEvents([needs,handover,testCards]),
};
