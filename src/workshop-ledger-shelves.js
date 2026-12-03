import {allocationFree,allocationModes,hasContiguousSpace} from './file-allocation.js';
import {createFat,fatStep} from './fat-table.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const place=measurement('空き棚は0・2・3・5・6番です。三つ並べる方法、次の棚を札でつなぐ方法、別の棚に一覧を置く方法を試し、三枚目まで調べる回数を記そう。',
  [['mode','置き方',{contiguous:'三つ並べる',linked:'次の棚を札でつなぐ',indexed:'別の棚に一覧を置く'}]],({mode})=>{
    if(mode==='contiguous'&&!hasContiguousSpace(allocationFree,3))return [['置いた頁','0／3'],['工房の返事','空きは五つありますが、三つ並んだ空きはありません']];
    const contiguous=mode==='contiguous';
    const first=allocationFree.find(slot=>allocationFree.includes(slot+1)&&allocationFree.includes(slot+2));
    const pages=contiguous?[first,first+1,first+2]:allocationFree.slice(0,3);
    return [['台帳を置いた棚',pages.join('、')],['一覧を置いた棚',mode==='indexed'?allocationFree[3]:'なし'],
      ['置いた頁','3／3'],['棚を調べた回数',contiguous?1:allocationModes[mode].reads]];
  },[{mode:'contiguous'},{mode:'linked'},{mode:'indexed'}]);

function chain(s,head){
  const route=[];
  for(let shelf=s.heads[head];shelf!==null&&shelf!==-1;shelf=s.table[shelf])route.push(shelf);
  return route.join('→')||'なし';
}
const shelfAction=['青の末尾につなぐ','赤の最初の棚を空ける','赤の続きの棚を空ける','新しい台帳の先頭に使う','新しい台帳の続きに使う','台帳を収めた'];
const shelves={
  prompt:'まず青の台帳の末尾に空き棚をつなぎ、今の順を記そう。次に赤の台帳を片づけ、空いた棚を新しい台帳の先頭と続きに使って、青もまだ読めることを記してね。',
  controls:{...Object.fromEntries(Array.from({length:6},(_,i)=>['pick:'+i,'棚'+i+'番を使う'])),reset:'最初の棚に戻す'},
  start:createFat,
  send(s,action){
    if(action==='reset')return {...createFat(),note:'台帳をしまい直す前に戻しました。'};
    if(s.stage>=5)return {...s,note:'新しい台帳を収めました。今の棚の順を記しましょう。'};
    const slot=Number(action.split(':')[1]);
    const next=fatStep(s,slot);
    return {...next,note:next.stage===s.stage?'棚は変わりませんでした。次の仕事と空き棚を確かめましょう。':shelfAction[s.stage]+'ため、棚'+slot+'番を更新しました。'};
  },
  read:s=>[['次の仕事',shelfAction[s.stage]],['青の台帳',chain(s,'A')],['赤の台帳',
    s.pending===null?chain(s,'B'):s.pending+'番を片づける途中'],['新しい台帳',chain(s,'C')],
    ['空き棚',s.table.flatMap((next,i)=>next===null?[i+'番']:[]).join('、')||'なし']],
  checks:{'青に空き棚をつないだ':s=>s.stage===1,'赤の棚を新しい台帳に渡した':s=>s.stage===5},
};
const paths=measurement('東と西の棚には、同じ「収穫帳」の札があります。入口には「最初に読む帳面」の札があります。札を一つずつ開き、どの台帳に着くか確かめよう。',
  [['place','開く札',{east:'東の収穫帳',west:'西の収穫帳',entrance:'入口の最初に読む帳面'}]],({place})=>{
    const mark={east:'若葉',west:'木の実',entrance:'若葉'}[place];
    return [['帳面の印',mark],['開いた台帳',{若葉:'青の台帳',木の実:'赤の台帳'}[mark]]];
  },[{place:'east'},{place:'west'},{place:'entrance'}]);

const growth=measurement('台帳の三枚は0・1・2番にあります。3・4番は埋まっています。続けて置ける棚をひとまとまりにして管理し、四枚目を足そう。次に、元の三枚のうち最後の一枚だけを探すとき、つなぎ札と一覧を比べてね。',
  [['plan','手掛かり',{ranges:'まとまりごとの札',linked:'つなぎ札',indexed:'棚の一覧'}],
    ['work','仕事',{add:'四枚目を足す',last:'三枚目だけを探す'}]],({plan,work})=>{
    const pages=[0,1,2];
    const occupied=new Set([...pages,3,4]);
    if(work==='add'){
      const shelf=[0,1,2,3,4,5,6].find(slot=>!occupied.has(slot));
      const updated={ranges:'0～2番、'+shelf+'番',linked:[...pages,shelf].join('→'),indexed:[...pages,shelf].join('、')};
      return [['新しい頁の棚',shelf+'番'],['更新後の手掛かり',updated[plan]]];
    }
    return [['開いた棚',pages.at(-1)+'番'],['棚を調べた回数',plan==='ranges'?2:allocationModes[plan].reads]];
  },[{plan:'ranges',work:'add'},{plan:'linked',work:'last'},{plan:'indexed',work:'last'}]);

const conditions=changingConditions([place,paths,growth]);
const events=playEvents([shelves]);
const at=i=>i===1?events:conditions;
const pos=i=>Math.max(0,i-1);
export const workshopLedgerShelves={
  'workshop-choose-how-to-place-the-ledger-pages':{
    prompts:[place.prompt,shelves.prompt,paths.prompt,growth.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
