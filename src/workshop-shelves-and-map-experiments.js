import {playEvents} from './workshop-measurements.js';
import {hashLabFind} from './hash-resize-lab.js';

const cards={one:1,six:6,eleven:11};
const blank=count=>Array(count).fill(null);
const firstSlot=(card,count)=>card%count;
function storeCard(table,card,mode){
  const next=table.slice();
  if(mode==='chain'){
    const slot=firstSlot(card,table.length);
    next[slot]=[...(table[slot]??[]),card];
  }else{
    const {path}=hashLabFind(table,card);
    next[path.at(-1)]=card;
  }
  return next;
}
const buildShelves=(count,keys)=>keys.reduce((table,key)=>storeCard(table,key,'linear'),blank(count));
const shelfRows=table=>table.map((card,i)=>['棚'+i,Array.isArray(card)?card.join('、'):String(card??'空き')]);
const collisions={
  prompt:'棚は0から4です。1、6、11を五つで割ると、どれも余りは1。棚1に束ねる場合と、空きが見つかるまで次の棚へ進む場合を試そう。',
  controls:{chain:'同じ棚の札は束にする',linear:'同じ棚が埋まっていれば次の棚へ進む',one:'札1をしまう',six:'札6をしまう',eleven:'札11をしまう'},
  start:()=>({mode:'chain',table:blank(5),stored:[]}),
  send(s,a){
    if(a==='chain'||a==='linear')return {...collisions.start(),mode:a,note:'使う棚を空にして、しまい方を変更した。'};
    const card=cards[a];
    if(s.stored.includes(card))return {...s,note:'その札はもうしまった。'};
    return {...s,table:storeCard(s.table,card,s.mode),stored:[...s.stored,card],note:card+'の札をしまった。'};
  },
  read:s=>[['しまい方',s.mode==='chain'?'同じ棚で束ねる':'次の空きへ進む'],...shelfRows(s.table),['今の様子',s.note??'棚は空。']],
  checks:{'三枚を同じ棚1に束ねる':s=>s.mode==='chain'&&s.table[1]?.length===3,
    '空きへ進む方法で、三枚をそれぞれしまう':s=>s.mode==='linear'&&s.stored.length===3},
};
const arranged=buildShelves(5,[1,6,11]);
const probeShelf=table=>hashLabFind(table,11);
function probeRows(result){
  return [['たどった棚',result?result.path.join(' → '):'未確認'],
    ['探した札',!result?'未確認':result.found?'11を棚'+result.path.at(-1)+'で見つけた':'11は見つからない']];
}
const deletion={
  prompt:'隣へ進む方法で置いた三枚から6を外します。棚2を空きに戻す場合と、外した印を残す場合で、11までたどれるか調べよう。',
  controls:{empty:'札6を外して棚2を空きに戻す',mark:'札6を外した印を棚2に残す',find:'札11を探す'},
  start:()=>({table:arranged,mode:null,result:null}),
  send(s,a){
    if(a==='find')return {...s,result:probeShelf(s.table),note:'最初の棚から順にたどった。'};
    const table=arranged.slice();
    table[2]=a==='empty'?null:'外した印';
    return {mode:a,table,result:null,note:'札6を外した。'};
  },
  read:s=>[...shelfRows(s.table),...probeRows(s.result)],
  checks:{'棚2を空きに戻すと、棚3まで探さないことを記す':s=>s.mode==='empty'&&s.result?.found===false,
    '外した印があれば棚3まで進んで11を見つける':s=>s.mode==='mark'&&s.result?.found===true},
};
const resize={
  prompt:'札6を外したので、残る札は1と11です。棚を五つから七つに増やし、元と同じ場所へ移す場合と、七つで割った余りを使って置き直す場合を比べよう。',
  controls:{copy:'札を前と同じ番号の棚へ移す',rehash:'七つで割った余りから札を置き直す',find:'新しい棚で札11を探す'},
  start:()=>({mode:null,table:blank(7),result:null}),
  send(s,a){
    if(a==='find')return s.mode?{...s,result:probeShelf(s.table),note:'七つで割った余りから探した。'}:
      {...s,note:'まず新しい棚に札を移そう。'};
    const retained=arranged.map(card=>card===6?null:card);
    const table=a==='copy'?[...retained,...blank(7-retained.length)]:buildShelves(7,retained.filter(card=>card!==null));
    return {mode:a,table,result:null,note:'新しい棚に札を移した。'};
  },
  read:s=>[...shelfRows(s.table),...probeRows(s.result),['今の様子',s.note??'札を移していない。']],
  checks:{'同じ番号の棚に移すだけでは新しい決まりで見つからない':s=>s.mode==='copy'&&s.result?.found===false,
    '余りを計算し直して棚4で見つける':s=>s.mode==='rehash'&&s.result?.path.at(-1)===4&&s.result.found},
};

const names=['入口','井戸','林','塔'];
const threeRoads=[[0,1,0],[0,2,3],[1,2,1]];
const destination=(from,to)=>names[from]+'から'+names[to];
function mapRecords(roads){
  const grid=names.map(()=>names.map(()=>null)),list=names.map(()=>[]);
  for(const [from,to,time] of roads){
    grid[from][to]=time;
    list[from].push({to,time});
  }
  return {grid,list};
}
const displayTime=time=>time===null?'道なし':time+'刻';
const direction={
  prompt:'入口から井戸へはすぐ着きます。二つの向きを別々に調べ、井戸側からも戻れるか確かめよう。',
  controls:{out:'入口から井戸へ調べる',back:'井戸から入口へ調べる'},
  start:()=>({from:null,to:null,time:null}),
  send(_,a){
    const [from,to]=a==='out'?[0,1]:[1,0];
    return {from,to,time:mapRecords(threeRoads).grid[from][to],note:'片道の向きを確かめた。'};
  },
  read:s=>[['調べる向き',s.from===null?'未選択':destination(s.from,s.to)],['道の様子',
    s.from===null?'未確認':s.time===null?'その向きには道がない':s.time+'刻で着く道がある']],
  checks:{'入口から井戸へは0刻の道がある':s=>s.from===0&&s.to===1&&s.time===0,
    '逆向きには道がないことを確かめる':s=>s.from===1&&s.to===0&&s.time===null},
};
const writeMap={
  prompt:'入口から通れる道を一覧で読もう。次に塔へ2刻の片道を描き足し、表の入口の行を読もう。もう一度一覧を読むと、追加した道がどう載るかな。',
  controls:{list:'入口からの行き先を一覧で読む',grid:'入口の行を表で読む',add:'入口から塔へ2刻の道を描き足す',reset:'道を描き足す前に戻る'},
  start:()=>({roads:threeRoads,mode:null}),
  send(s,a){
    if(a==='reset')return writeMap.start();
    if(a==='add')return s.roads.length===3?{roads:[...s.roads,[0,3,2]],mode:null,note:'新しい道を加えた。'}:
      {...s,note:'その道はすでにある。'};
    return {...s,mode:a,note:'入口から通れる道を調べた。'};
  },
  read(s){
    const {list,grid}=mapRecords(s.roads);
    return [['道の本数',s.roads.length+'本'],...(s.mode==='list'?
      [['入口からの道',list[0].map(({to,time})=>names[to]+displayTime(time)).join('、')]]:
      s.mode==='grid'?[['行き先の順',names.join('、')],['入口の行',grid[0].map(displayTime).join('、')]]:[['入口からの道','まだ読んでいない']])];
  },
  checks:{'一覧から、入口の片道二本を読む':s=>s.mode==='list'&&s.roads.length===3,
    '塔への道を加え、表の入口の行で確かめる':s=>s.mode==='grid'&&s.roads.length===4},
};
const twelveRoads=names.flatMap((_,from)=>names.flatMap((_,to)=>from===to?[]:[[from,to,1]]));
const compareMaps={
  prompt:'道が少ない時と、どの二地点にも道がある時を比べよう。一覧と表で記録した量を数え、入口から塔に直接行けるか調べるために何欄読むか確かめよう。',
  controls:{sparse:'道が三本の地図を使う',dense:'各地点からほかの三地点へ行ける地図を使う',scan:'一覧と表で入口から塔への道を調べる'},
  start:()=>({kind:'sparse',readings:null}),
  send(s,a){
    if(a!=='scan')return {kind:a,readings:null,note:'地図を入れ替えた。'};
    const {grid,list}=mapRecords(s.kind==='sparse'?threeRoads:twelveRoads);
    const at=list[0].findIndex(edge=>edge.to===3);
    return {...s,readings:{count:list.reduce((sum,row)=>sum+row.length,0),grid:grid.flat().length,
      searched:at<0?list[0].length:at+1,found:grid[0][3]!==null},note:'同じ道を一覧と表から探した。'};
  },
  read:s=>[['地図',s.kind==='sparse'?'道が少ない':'どの地点にも行ける'],
    ...(s.readings?[['一覧に書く道',s.readings.count+'本'],['表の欄',s.readings.grid+'欄'],
      ['一覧で調べた欄',s.readings.searched+'欄'],['表で調べた欄','1欄'],
      ['塔への道',s.readings.found?'ある':'ない']]:[['調べた結果','未確認']])],
  checks:{'道が三本の地図で、書いた量と調べた量を数える':s=>s.kind==='sparse'&&s.readings?.count===3,
    '道が十二本の地図でも同じことを調べる':s=>s.kind==='dense'&&s.readings?.count===12},
};
export const workshopShelvesAndMapExperiments={
  'workshop-keep-finding-keys-after-two-records-choose-the-same-slot':playEvents([collisions,deletion,resize]),
  'workshop-read-the-same-routes-from-a-list-and-a-grid':playEvents([direction,writeMap,compareMaps]),
};
