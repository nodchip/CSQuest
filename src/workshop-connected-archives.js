import {fileLayoutTrace,fileLayouts} from './file-layout-device.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const building={
  prompt:'東の書庫にする範囲を空けて記そう。それから棚を整えて本に名前を付け、工房の扉につなぎましょう。',
  controls:{reserve:'東半分を取り置く',arrange:'東に棚と本の名札をそろえる',connect:'扉から東の書庫へ道を通す',reset:'はじめに戻す'},
  start:()=>({step:0}),
  send(s,a){
    if(a==='reset')return {step:0,note:'どの範囲もまだ取り置いていません。'};
    const next=['reserve','arrange','connect'][s.step];
    if(a!==next)return {...s,note:'取り置き、棚の準備、扉への接続の順に進めよう。'};
    return {step:s.step+1,note:['東半分を取り置きました。','東の本に名札を付けました。','扉の先に東の書庫が見えました。'][s.step]};
  },
  read:s=>[['取り置いた範囲',s.step?'東半分':'なし'],['本の名札',s.step>=2?'並べた':'まだない'],
    ['扉の先',s.step===3?'東の書庫':'まだつないでいない']],
  checks:{'範囲を先に取り置いた':s=>s.step===1,'棚を整えてから扉につないだ':s=>s.step===3},
};

const source=measurement('扉の先を替え、工房の蔵、遠くの仲間の蔵、工房の蔵への別の道、仮置き場を巡ろう。',
  [['source','扉の先',{local:'工房の蔵',remote:'遠くの仲間の蔵',bound:'工房の蔵への裏道',temporary:'仮置き場'}]],({source})=>{
    const records={local:'工房の控え',remote:'遠くの仲間の控え',temporary:'作業中の札'};
    return [['扉の先',records[source==='bound'?'local':source]],['置き場',{local:'工房',remote:'遠い蔵',bound:'工房',temporary:'仮置き場'}[source]]];
  },['local','remote','bound','temporary'].map(source=>({source})));

const interfaces=measurement('同じ窓口から、保管した巻物、仲間から届いた筒、印を受け取るだけの口を開こう。どの印を読めるか比べてね。',
  [['entry','開けるもの',{file:'保管した巻物',pipe:'仲間から届く筒',drop:'印を受け取るだけの口'}]],({entry})=>{
    const stored='AB';
    const sent='CD';
    if(entry==='drop')return [['受け取った印',sent],['渡した印を後から読めるか','読めない']];
    return [['開いた口から読めた印',entry==='file'?stored:sent],['どこにあったか',entry==='file'?'棚の巻物':'仲間が送った筒']];
  },['file','pipe','drop'].map(entry=>({entry})));

const startClose=()=>({open:true,writing:true,connected:true,last:null});
const close={
  prompt:'書庫には読みかけの本と書きかけの記録があります。道を外せない理由を確かめ、本を閉じてもう一度試そう。最後に記録を仕上げて道を外します。',
  controls:{disconnect:'書庫への道を外す',close:'開いている本を閉じる',finish:'書きかけの記録を仕上げる',reset:'本を開いた状態に戻す'},
  start:startClose,
  send(s,a){
    if(a==='reset')return {...startClose(),note:'本と記録を使っている状態に戻しました。'};
    if(a==='close')return {...s,open:false,last:'本を閉じた',note:'開いていた本を閉じました。'};
    if(a==='finish')return {...s,writing:false,last:'記録を仕上げた',note:'書きかけの記録を仕上げました。'};
    const last=s.open?'開いている本がある':s.writing?'書きかけの記録がある':'道を外した';
    return {...s,connected:s.open||s.writing,last,note:last+'。'};
  },
  read:s=>[['開いている本',s.open?'一冊':'なし'],['書きかけの記録',s.writing?'一件':'なし'],['返事',s.last??'まだ操作していない']],
  checks:{'開いている本がある':s=>s.last==='開いている本がある','書きかけの記録がある':s=>s.last==='書きかけの記録がある',
    '道を外した':s=>!s.connected},
};
const entryConditions=changingConditions([source,interfaces]);
const entryEvents=playEvents([building,close]);
const entryType=i=>i===0||i===3?entryEvents:entryConditions;
const entryIndex=i=>[0,0,1,1][i];

const layout=measurement('台帳は四頁です。頁を近い棚に並べたときと、離れた棚に置いたときとで、板と水晶それぞれに頼んだ時間を比べよう。',
  [['device','道具',{disk:'回る板',flash:'水晶'}],['layout','置き方',{compact:'近い棚に並べる',scattered:'離れた棚に置く'}]],({device,layout})=>{
    const order=fileLayouts[layout].positions;
    const result=fileLayoutTrace(device+':'+layout,order);
    return [['棚を読む順',order.join('→')],['調べ終わるまで',result.cost+'刻']];
  },['disk','flash'].flatMap(device=>['compact','scattered'].map(layout=>({device,layout}))));

const lookup=measurement('名札から台帳の印を調べます。次に、その印から頁の棚を確かめ、前の版を取り出そう。',
  [['task','見に行く場所',{names:'名札の一覧',blocks:'頁を置く棚の案内',version:'前の版をしまった棚'}]],({task})=>{
    const name='秋の荷';
    const seal={'秋の荷':'若葉'}[name];
    const shelves={若葉:[2,3]};
    const earlier={若葉:4};
    if(task==='names')return [['名札',name],['台帳の印',seal]];
    if(task==='blocks')return [['台帳の印',seal],['台帳の棚',shelves[seal].join('番、')+'番']];
    return [['台帳の印',seal],['前の台帳',earlier[seal]]];
  },['names','blocks','version'].map(task=>({task})));

const startCopy=()=>({value:4,saved:null,restored:null});
const backup={
  prompt:'台帳には荷が四つと記してあります。先に離れた蔵へ写しを取り、その数を記そう。今の台帳を八つに書き直してから、離れた蔵で前の数を読んでね。',
  controls:{save:'離れた蔵に台帳の写しを取る',update:'今の台帳を八つに直す',recover:'離れた蔵の写しを読み直す',reset:'四つと書いた時点に戻す'},
  start:startCopy,
  send(s,a){
    if(a==='reset')return {...startCopy(),note:'写しを取る前に戻しました。'};
    if(a==='save')return {...s,saved:s.value,restored:null,note:'今の台帳の写しを取りました。'};
    if(a==='update')return {...s,value:8,restored:null,note:'今の台帳を八つに直しました。'};
    return {...s,restored:s.saved,note:s.saved===null?'写しがまだありません。':'写しを開き、数を読み直しました。'};
  },
  read:s=>[['今の台帳の数',s.value],['写しの数',s.saved??'まだ写していない'],['読み直した写し',s.restored??'まだ読んでいない']],
  checks:{'四つの記録を写した':s=>s.value===4&&s.saved===4,'今の台帳を直した後に写しを読んだ':s=>s.value===8&&s.restored===4},
};

const failure=measurement('荷が四つだった日の控えは、工房の蔵か離れた蔵に置けます。新しい台帳だけがなくなった場合と、工房の蔵そのものが使えない場合で、どちらの控えが読めるか試そう。',
  [['plan','控えの置き場所',{same:'工房の蔵',elsewhere:'離れた蔵'}],['fault','困りごと',{page:'今の台帳がなくなった',store:'工房の蔵が使えない'}]],({plan,fault})=>{
    const recoverable=fault==='page'||plan==='elsewhere';
    return [['読み戻せた数',recoverable?4:'読めない'],['理由',recoverable?'控えを開けた':'前の台帳も同じ蔵にある']];
  },[{plan:'same',fault:'page'},{plan:'same',fault:'store'},{plan:'elsewhere',fault:'store'}]);

const backupConditions=changingConditions([layout,lookup,failure]);
const backupEvents=playEvents([backup]);
const backupType=i=>i===2?backupEvents:backupConditions;
const backupIndex=i=>[0,1,0,2][i];

export const workshopConnectedArchives={
  'workshop-open-different-shelves-through-one-place':{
    prompts:[building.prompt,source.prompt,interfaces.prompt,close.prompt],
    start:i=>entryType(i).start(entryIndex(i)),
    controls:i=>entryType(i).controls(entryIndex(i)),
    apply:(s,a,i)=>entryType(i).apply(s,a,entryIndex(i)),
    view:(s,i)=>entryType(i).view(s,entryIndex(i)),
    complete:(i,s)=>entryType(i).complete(entryIndex(i),s),
    pending:(i,s)=>entryType(i).pending(entryIndex(i),s),
  },
  'workshop-save-an-older-version-in-a-separate-place':{
    prompts:[layout.prompt,lookup.prompt,backup.prompt,failure.prompt],
    start:i=>backupType(i).start(backupIndex(i)),
    controls:i=>backupType(i).controls(backupIndex(i)),
    apply:(s,a,i)=>backupType(i).apply(s,a,backupIndex(i)),
    view:(s,i)=>backupType(i).view(s,backupIndex(i)),
    complete:(i,s)=>backupType(i).complete(backupIndex(i),s),
    pending:(i,s)=>backupType(i).pending(backupIndex(i),s),
  },
};
