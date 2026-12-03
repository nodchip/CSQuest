import {bootExpectation} from './boot-chain.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const startWindow=()=>({arrived:false,verified:false,direct:false,copies:0});
const counter={
  prompt:'荷札の原本は奥の戸棚にあり、職人の証で受け取れるのは写し一枚です。まず戸棚が開くか確かめて記しましょう。次に窓口へ行き、番に証を見せて写しを頼んでね。',
  controls:{direct:'職人が奥の戸棚を開けられるか確かめる',window:'番のいる窓口へ行く',verify:'職人の証を番に見せる',copy:'荷札の写しを一枚頼む',reset:'入口から試し直す'},
  start:startWindow,
  send(s,a){
    if(a==='reset')return {...startWindow(),note:'入口に戻りました。'};
    if(a==='direct')return {...s,direct:true,note:'戸棚を開けるのは番の札を持つ人だけです。'};
    if(a==='window')return {...s,arrived:true,note:'職人の窓口に着きました。'};
    if(a==='verify'&&s.arrived)return {...s,verified:true,note:'番が職人の証を確かめました。'};
    if(a==='copy'&&s.verified&&!s.copies)return {...s,copies:1,note:'番が荷札を一枚写して渡しました。'};
    return {...s,note:'窓口と証を確かめてから頼みましょう。'};
  },
  read:s=>[['窓口の返事',s.copies?'写しを渡した':s.verified?'職人の証を確認した':s.direct?'奥の戸棚は開けられない':'まだ頼んでいない'],
    ['荷札の写し',s.copies+'枚']],
  checks:{'職人の証では奥の戸棚は開かない':s=>s.direct&&!s.arrived,
    '番が証を確かめて写しを渡す':s=>s.verified&&s.copies===1},
};

const guest=measurement('東の部屋を借りている管理役が、札を整理したり部屋の貸し先を変えたりします。東、西、建物の玄関で頼んで、どこまで扱えるか見ましょう。貸し先の変更は建物の係にも頼んでね。',
  [['actor','頼む係',{guest:'東の部屋の管理役',host:'建物の貸出係'}],
    ['target','頼む仕事',{east:'東の部屋の札を整理する',west:'西の部屋の札を整理する',rent:'部屋の貸し先を変える'}]],
  ({actor,target})=>{
    const reply=target==='rent'?actor==='host'?'部屋の貸し先を変更した':'部屋を貸す係の仕事':
      actor==='host'?'部屋を借りた係に頼む':target==='east'?'東の部屋の札を整理した':'管理を頼まれた部屋の外';
    return [['依頼の結果',reply]];
  },[{actor:'guest',target:'east'},{actor:'guest',target:'west'},{actor:'guest',target:'rent'},{actor:'host',target:'rent'}]);

const startup={
  prompt:'開店前の工房には、職人の窓口、建物の貸出係、装置を点検する係がいます。職人の窓口を訪ねた時点を記し、次に装置の係へ点検を頼みましょう。建物の貸出係へは、部屋を借りる頼みを届けてください。',
  controls:{window:'開店前に職人の窓口へ行く',mechanic:'装置の係に部品を届ける',inspect:'装置の係が開店前の点検をする',
    council:'建物の貸出係に部屋を頼む',reset:'開店前から試し直す'},
  start:()=>({waited:false,delivered:false,inspected:false,rent:false,reply:'まだ頼んでいない'}),
  send(s,a){
    if(a==='reset')return {...startup.start(),note:'開店前の入口に戻りました。'};
    if(a==='window')return {...s,waited:true,reply:'職人の窓口が受け取った',note:s.inspected?'職人の窓口へ頼めます。':'職人の窓口は装置の点検を待っています。'};
    if(a==='mechanic')return {...s,delivered:true,reply:'装置の係が受け取った',note:'部品は開店前の点検台へ届きました。'};
    if(a==='inspect'&&s.delivered)return {...s,inspected:true,note:'装置の係が部品を確認しました。'};
    if(a==='council')return {...s,rent:true,reply:'部屋を貸す係が受け取った',note:'建物の貸出係が部屋の頼みを預かりました。'};
    return {...s,note:'先に点検する部品を届けましょう。'};
  },
  read:s=>[['開店前の状態',s.inspected?'点検済み':'点検待ち'],['来た頼み',s.reply]],
  checks:{'窓口は点検が済むまで待つ':s=>s.waited&&!s.inspected,
    '開店前の部品は装置の係が点検する':s=>s.inspected&&s.reply==='装置の係が受け取った',
    '部屋の貸し先は建物の係が扱う':s=>s.rent},
};

const tested=measurement('荷札の写しを一枚頼みます。確かな出所の部品と、使ってよい東の部屋と、荷札を読める許しをそろえて試しましょう。次に一つずつ変え、どの確認で止まるか見てね。',
  [['part','開店前の部品',{sealed:'出所が確かな部品',unknown:'出所を確かめられない部品'}],
    ['room','写しを頼む部屋',{east:'使ってよい東の部屋',west:'割り当てられていない西の部屋'}],
    ['book','荷札を読む許し',{open:'許しがある',closed:'許しがない'}]],
  ({part,room,book})=>{
    const power=bootExpectation(part==='sealed'?'good':'badLoader','loader');
    const roomAllowed=power&&room==='east';
    return [['開店',power?'点検済み':'出所を確かめられず休止'],
      ['部屋の確認',!power?'未確認':roomAllowed?'割り当て内':'割り当て外'],
      ['荷札の確認',!roomAllowed?'未確認':book==='open'?'読む許しがある':'読む許しがない'],
      ['写しの受け渡し',roomAllowed&&book==='open'?'1枚':'0枚']];
  },[{part:'sealed',room:'east',book:'open'},{part:'unknown',room:'east',book:'open'},
    {part:'sealed',room:'west',book:'open'},{part:'sealed',room:'east',book:'closed'}]);

const measurements=changingConditions([guest,tested]);
const events=playEvents([counter,startup]);
const at=i=>i%2===0?events:measurements;
const pos=i=>Math.floor(i/2);
export const workshopLayeredDoors={
  'workshop-who-guards-each-room-of-the-machine':{
    prompts:[counter.prompt,guest.prompt,startup.prompt,tested.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
