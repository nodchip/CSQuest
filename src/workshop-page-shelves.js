import {createPageTrial,processPageCases,processPageStep} from './process-pages.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const shelves=changingConditions([
  measurement(['案内番号291と302を、東と西の職人の棚で探しましょう。同じ案内番号でも、棚で使う番号は変わるでしょうか。','案内番号を256個ずつ分けます。帳面0は案内番号0〜255、帳面1は256〜511です。','帳面1は、東の職人が3番棚、西の職人が5番棚に置きます。'],
    [['person','案内の持ち主',{east:'東の職人',west:'西の職人'}],['place','手元の案内番号',{'291':'291','302':'302'}]],
    ({person,place})=>{
      const address=Number(place), leaf=Math.floor(address/256), offset=address%256;
      const shelf=({east:{1:3},west:{1:5}})[person][leaf];
      return [['帳面の番号',leaf],['帳面の中の位置',offset],['棚',shelf+'番'],['棚の通し番号',shelf*256+offset]];
    },[{person:'east',place:291},{person:'east',place:302},{person:'west',place:291}]),
]);

const readers={
  prompt:'二人がそれぞれ一番の帳面を使います。東が7と書いて西が読み、西が3と書いて東が読みましょう。二人の帳面を別々の枠にしまう場合と、同じ枠にしまう場合で比べてね。',
  controls:{'a-write':'東が7と書く','b-read':'西が数を読む','b-write':'西が3と書く','a-read':'東が数を読む',
    private:'別々の枠を使って試し直す',shared:'同じ枠を使って試し直す'},
  start:()=>createPageTrial('private'),
  send(s,a){
    if(a==='private'||a==='shared')return {...createPageTrial(a),note:'どちらの枠も0に戻しました。'};
    const map=processPageCases[s.id];
    const value=a==='b-read'?s.frames[map.b]:a==='a-read'?s.frames[map.a]:null;
    const next=processPageStep(s,a,value);
    return next?{...next,note:a.endsWith('read')?'帳面から'+value+'と読みました。':'帳面に数を書きました。'}:
      {...s,note:'東と西が交互に一手ずつ進める順で試しましょう。'};
  },
  read:s=>[['西が読んだ数',s.history.find(row=>row[0]==='b-read')?.[1]??'まだ読んでいない'],
    ['東が読んだ数',s.history.find(row=>row[0]==='a-read')?.[1]??'まだ読んでいない']],
  checks:{'別々の枠では片方の変更が伝わらない':s=>s.id==='private'&&s.stage==='done',
    '同じ枠では変更が両方に見える':s=>s.id==='shared'&&s.stage==='done'},
};

const access={
  prompt:'初めはどちらの帳面にも書けます。両方に一つ印を足して記しましょう。次に二枚目を読むだけに変え、一枚目には書けることと、二枚目は読めることを確かめてね。',
  controls:{write1:'一枚目に印を一つ足す',write2:'二枚目に印を一つ足す',seal:'二枚目を読むだけにする',read2:'二枚目の印の数を読む',reset:'両方書ける状態へ戻す'},
  start:()=>({first:0,second:0,readOnly:false,denied:false,read:false}),
  send(s,a){
    if(a==='reset')return {...access.start(),note:'二枚とも書ける状態に戻しました。'};
    if(a==='seal')return {...s,readOnly:true,note:'二枚目だけ、読む許しに変えました。'};
    if(a==='write1')return {...s,first:s.first+1,note:'一枚目に印を足しました。'};
    if(a==='read2')return {...s,read:true,note:'二枚目にある印を読みました。'};
    if(s.readOnly)return {...s,denied:true,note:'二枚目に印を足すことはできません。'};
    return {...s,second:s.second+1,note:'二枚目にも印を足しました。'};
  },
  read:s=>[['一枚目の数',s.first],['二枚目の数',s.second],
    ['二枚目の返事',s.denied&&s.read?'読めるが書けない':s.denied?'書けない':s.read?'読めた':'まだ読んでいない']],
  checks:{'初めは二枚とも書ける':s=>!s.readOnly&&s.first===1&&s.second===1,
    '二枚目だけ読む許しに変えた':s=>s.readOnly&&s.denied&&s.read&&s.first===2&&s.second===1},
};

const lookups={
  prompt:'棚のどこに帳面があるかを控えた札と、帳面の中身を控えた札があります。初めて読む場合、続けて読む場合、中身の控えだけを片づけたあとに読む場合を比べよう。その後、帳面がまだ棚にない場合と、読む許しだけで書く場合も試しましょう。',
  controls:{read:'帳面を読む',clear:'中身の控えだけを片づける',missing:'まだ届かない帳面を選ぶ',seal:'読むことだけ許された帳面を選ぶ',
    write:'帳面に印を書けるか確かめる',reset:'棚の案内と中身の控えを空にする'},
  start:()=>({resident:true,writable:true,path:false,cached:false,last:null}),
  send(s,a){
    if(a==='reset')return {...lookups.start(),note:'二つの控えを空にしました。'};
    if(a==='clear')return {...s,cached:false,last:null,note:'中身の控えだけを片づけました。'};
    if(a==='missing'||a==='seal')return {...lookups.start(),resident:a==='seal',writable:false,note:'別の帳面を選びました。'};
    const path=s.path?'案内の控えを使った':'棚の案内で調べた';
    if(!s.resident)return {...s,last:{path,data:'まだ棚にない'},note:'案内はありますが帳面は届いていません。'};
    if(a==='write'&&!s.writable)return {...s,path:true,last:{path,data:'書く許しがない'},note:'書く許しがないので帳面は変わりません。'};
    const data=s.cached?'控えを使った':'棚から読み直した';
    return {...s,path:true,cached:true,last:{path,data},note:'置き場所を調べ、中身の控えがあるか確かめました。'};
  },
  read:s=>[['置き場所',s.last?.path??'まだ調べていない'],['中身',s.last?.data??'まだ見ていない']],
  checks:{'最初は棚の案内と中身を調べる':s=>s.last?.path==='棚の案内で調べた'&&s.last?.data==='棚から読み直した',
    '二つの控えを両方使う':s=>s.last?.path==='案内の控えを使った'&&s.last?.data==='控えを使った',
    '案内は再利用し、中身は棚から取る':s=>s.last?.path==='案内の控えを使った'&&s.last?.data==='棚から読み直した',
    '帳面そのものが届いていない':s=>s.last?.data==='まだ棚にない','書く許しがない':s=>s.last?.data==='書く許しがない'},
};

const events=playEvents([readers,access,lookups]);
const at=i=>i===0?shelves:events;
const pos=i=>Math.max(0,i-1);
export const workshopPageShelves={
  'workshop-find-where-each-page-is-kept':{
    prompts:[...shelves.prompts,...events.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
