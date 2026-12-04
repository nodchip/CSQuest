import {doubled,input,square,sum} from './workshop-joined-batches.js';
import {parcels,put,read} from './workshop-archive-api.js';
import {playEvents} from './workshop-measurements.js';

const area=lengths=>sum(lengths.map(square));
const halves=[input.slice(0,4),input.slice(4)];
const widths={left:halves[0],right:halves[1]};
const teamNames={left:'西の係',right:'東の係'};
const work={
  prompt:'正方形の敷石を敷く広さを調べます。一辺が1から4の区画を西の係、5から8を東の係に任せます。片方だけの控えを受け取った時点と、両方がそろった時点で広さを求めてね。',
  controls:{start:'二人に調べ始めてもらう',left:'西の係の控えを受け取る',right:'東の係の控えを受け取る',join:'二人の控えを合わせる',reset:'二人が始める前に戻す'},
  start:()=>({active:false,left:null,right:null,total:null,missing:false}),
  send(s,a){
    if(a==='reset')return {...work.start(),note:'区画を調べる前に戻した。'};
    if(a==='start')return {...s,active:true,note:'西と東の係が別々に調べ始めた。'};
    if(!s.active)return {...s,note:'先に二人へ調べてもらおう。'};
    if(a==='join'){
      const missing=s.left===null||s.right===null;
      return {...s,missing,total:missing?null:s.left+s.right,note:missing?'片方の控えが足りない。':'二人の控えを合わせた。'};
    }
    return {...s,[a]:area(widths[a]),missing:false,note:teamNames[a]+'の控えを受け取った。'};
  },
  read:s=>[['西の控え',s.left??'まだ届かない'],['東の控え',s.right??'まだ届かない'],
    ['全体の広さ',s.total??(s.missing?'控えが足りない':'まだ合わせていない')]],
  checks:{'片方の控えだけでは全体を求められない':s=>s.missing&&(s.left!==null||s.right!==null),
    '二人分をそろえて全体を求める':s=>s.total===area(input)},
};
const areas={
  prompt:'区画の担当を決め直します。二人が同じ区画を受け持つと広さはどう数えられるかな。担当を分けた場合と、同じ区画を調べた場合を比べよう。',
  controls:{same:'二人とも一辺1から4の区画を調べる',split:'1から4と5から8で区画を分ける',measure:'今の分け方で二人が広さを調べる'},
  start:()=>({mode:'same',figures:null}),
  send(s,a){
    if(a!=='measure')return {mode:a,figures:null,note:'二人が受け持つ区画を変えた。'};
    const groups=s.mode==='same'?[halves[0],halves[0]]:halves;
    return {...s,figures:groups.map(area),note:'二人の広さを別々に調べた。'};
  },
  read:s=>[['東の係が調べる区画',s.mode==='same'?'西と同じ1から4':'5から8'],
    ...(s.figures?[['西の広さ',s.figures[0]],['東の広さ',s.figures[1]],['二人の控えの合計',sum(s.figures)]]:[])],
  checks:{'同じ場所を数える場合':s=>s.mode==='same'&&s.figures!==null,'別々の場所を数える場合':s=>s.mode==='split'&&s.figures!==null},
};
const entries={even:input,odd:input.slice(0,7),empty:[]};
const stones={
  prompt:'測る区画の札を二枚ずつ取ると手間を減らせます。八枚、七枚、札がない場合を試してね。最後に一枚だけ余ったら足すかどうかも替えて比べます。',
  controls:{even:'八枚の札を使う',odd:'七枚の札を使う',empty:'札のない棚を使う',
    keep:'余った一枚も数える',drop:'二枚そろった分だけ数える',test:'今の棚で広さを調べる'},
  start:()=>({deck:'even',last:true,outcome:null}),
  send(s,a){
    if(Object.hasOwn(entries,a))return {...s,deck:a,outcome:null,note:'調べる札の束を替えた。'};
    if(a!=='test')return {...s,last:a==='keep',outcome:null,note:'最後の札を扱う決まりを替えた。'};
    const values=entries[s.deck];
    const leftover=values.length%2;
    const outcome=doubled(s.last||!leftover?values:values.slice(0,-1));
    return {...s,outcome,note:'二枚ずつ調べ、余った札の扱いを確かめた。'};
  },
  read:s=>[['札の枚数',entries[s.deck].length],['余った札',s.last?'加える':'加えない'],...(s.outcome===null?[]:[
    ['二枚ずつ調べた回数',Math.floor(entries[s.deck].length/2)],['求めた広さ',s.outcome],['一枚ずつ数えた広さ',area(entries[s.deck])]])],
  checks:{'八枚を二枚ずつ数える':s=>s.outcome===204&&s.deck==='even','七枚で余りを飛ばした結果を見る':s=>s.outcome===91&&s.deck==='odd',
    '七枚で余りも調べる':s=>s.outcome===140&&s.deck==='odd','札がなければ広さは0':s=>s.outcome===0&&s.deck==='empty'},
};
const combine={
  prompt:'西と東の控えから「合わせた広さ」と「先に選んだ区画からもう一方を引いた差」を作ります。足す場合と引く場合で、どちらの控えを先に使うか替えてみよう。',
  controls:{left:'西の控えを先に使う',right:'東の控えを先に使う',add:'二つの広さを足す',subtract:'先の広さから後の広さを引く'},
  start:()=>({first:'left',operation:null,result:null}),
  send(s,a){
    if(a==='left'||a==='right')return {first:a,operation:null,result:null,note:'先に使う控えを替えた。'};
    const first=area(widths[s.first]),second=area(widths[s.first==='left'?'right':'left']);
    return {...s,operation:a,result:a==='add'?first+second:first-second,note:'今の順で二つの広さを計算した。'};
  },
  read:s=>[['先に使った控え',teamNames[s.first]],...(s.result===null?[]:[['計算した数',s.result]])],
  checks:Object.fromEntries(Object.keys(widths).flatMap(first=>['add','subtract'].map(operation=>[
    teamNames[first]+'を先にして'+(operation==='add'?'足す':'引く'),s=>s.first===first&&s.operation===operation,
  ]))),
};

const names={L1:'橋便',L2:'森便'};
const archiveText=book=>[...book.keys()].map(id=>names[id]).join('、')||'まだ記録がない';
const entryText=record=>names[record.id]+'は'+record.route+'へ';
const named={
  prompt:'倉庫の控えには、橋便と森便があります。倉庫で届け先を確かめ、自分の台帳には橋便だけを写してね。写す前と後に台帳を読んで比べます。',
  controls:{source:'倉庫の控えを見る',copy:'橋便の届け先を台帳に写す',verify:'台帳から橋便を読む',reset:'写す前の空の台帳に戻す'},
  start:()=>({book:new Map(),opened:false,checked:null}),
  send(s,a){
    if(a==='reset')return {...named.start(),note:'写す前の空の台帳に戻した。'};
    if(a==='source')return {...s,opened:true,note:'倉庫で二つの便の控えを読んだ。'};
    if(a==='verify')return {...s,checked:read('L1',s.book),note:'台帳から橋便の控えを探した。'};
    if(!s.opened)return {...s,note:'先に倉庫の控えで届け先を確かめよう。'};
    const book=new Map(s.book);
    put(parcels[0],book);
    return {...s,book,checked:null,note:'橋便の届け先を指定した欄に写した。'};
  },
  read:s=>[['倉庫の控え',s.opened?parcels.map(entryText).join('、'):'まだ見ていない'],
    ['台帳にある便',archiveText(s.book)],...(s.checked?[['橋便の控え',s.checked[1]]]:[])],
  checks:{'写す前は台帳に橋便がない':s=>s.checked?.[0]===404,
    '倉庫で二便の届け先を読む':s=>s.opened,
    '写したあとに橋便を台帳で確かめる':s=>s.checked?.[0]===200&&s.book.size===1},
};
const retry={
  prompt:'橋便の控えを台帳に写し、返事を待たずに同じ控えを送り直します。受け付けの返事と、台帳に実際に何件残るかを比べてね。',
  controls:{copy:'橋便の同じ控えを届ける',reset:'控えを写す前に戻す'},
  start:()=>({book:new Map(),status:null}),
  send(s,a){
    if(a==='reset')return {...retry.start(),note:'控えを写す前に戻した。'};
    const book=new Map(s.book),status=put(parcels[0],book);
    return {book,status,note:'台帳の橋便の欄へ同じ控えを書いた。'};
  },
  read:s=>[['台帳の記録',s.book.size+'件'],['橋便の届け先',read('L1',s.book)[1]],
    ...(s.status?[['受け付けの返事',s.status===201?'新しく控えを作った':'同じ欄へ書き直した']]:[])],
  checks:{'最初に控えが一件できる':s=>s.status===201&&s.book.size===1,'同じ控えを送り直しても一件':s=>s.status===200&&s.book.size===1},
};
const verify={
  prompt:'台帳には橋便だけが写してあります。橋便と森便をそれぞれ読んでから、森便も倉庫の控えで確かめて写し、もう一度読み直そう。',
  controls:{bridge:'台帳から橋便を読む',forest:'台帳から森便を読む',copy:'倉庫で確かめた森便を台帳に写す',reset:'橋便だけを写した台帳へ戻す'},
  start:()=>({book:new Map([['L1',parcels[0]]]),query:null,reply:null}),
  send(s,a){
    if(a==='reset')return {...verify.start(),note:'橋便だけを写した台帳へ戻した。'};
    if(a==='copy'){
      const book=new Map(s.book);
      put(parcels[1],book);
      return {book,query:null,reply:null,note:'森便を同じ番号の欄へ写した。'};
    }
    const query=a==='bridge'?'L1':'L2';
    return {...s,query,reply:read(query,s.book),note:'台帳に便の番号があるかを調べた。'};
  },
  read:s=>[['台帳にある便',archiveText(s.book)],...(s.reply?[[names[s.query]+'の届け先',s.reply[1]]]:[])],
  checks:{'橋便を読み直す':s=>s.query==='L1'&&s.reply[0]===200,
    '森便を写すまでは見つからない':s=>s.query==='L2'&&s.reply[0]===404,
    '写した森便の届け先を確かめる':s=>s.query==='L2'&&s.reply[0]===200},
};

const stages={source:'倉庫を読む',find:'森便の欄を探す',copy:'届け先を写す',check:'台帳を読み直す'};
function execute(order,closed){
  const book=new Map([['L1',parcels[0]]]);
  let contents=null,record=null,confirmed=false;
  const status=[];
  for(const action of order){
    if(action==='source'){
      contents=closed?null:parcels;
      status.push(['倉庫',contents?'控えを読んだ':'閉まっていて読めない']);
    }
    if(action==='find'){
      record=contents?.find(item=>item.id==='L2');
      status.push(['森便',record?entryText(record):'届け先が分からない']);
    }
    if(action==='copy'){
      if(record)put(record,book);
      status.push(['台帳への書き込み',record?'森便を写した':'届け先が確かでないので書かない']);
    }
    if(action==='check'){
      const [code,route]=read('L2',book);
      confirmed=code===200&&route===record?.route;
      status.push(['写した内容の照合',confirmed?'届け先は'+route:'まだ照合できない']);
    }
  }
  return {book,status,confirmed};
}
const workflow={
  prompt:'倉庫で森便を調べ、台帳に写してから読み直す手順を組みます。倉庫が閉まっている場合にも動かし、前の台帳が保たれるか確かめてね。',
  controls:{...stages,open:'倉庫を開けた場合を選ぶ',closed:'倉庫が閉まった場合を選ぶ',reset:'置いた手順を外す',test:'並べた順に手順を実行する'},
  start:()=>({steps:[],closed:false,result:null}),
  send(s,a){
    if(a==='reset')return {...s,steps:[],result:null,note:'並べた手順を外した。'};
    if(a==='open'||a==='closed')return {...s,closed:a==='closed',result:null,note:'倉庫の状態を変えた。'};
    if(a==='test')return {...s,result:execute(s.steps,s.closed),note:'今の順で帳面と台帳を確かめた。'};
    return {...s,steps:s.steps.includes(a)?s.steps:[...s.steps,a],result:null,note:'手順を一つ置いた。'};
  },
  read:s=>[['置いた手順',s.steps.map(step=>stages[step]).join(' → ')||'まだ置いていない'],
    ...(s.result?[...s.result.status,['台帳に残った便',archiveText(s.result.book)]]:[])],
  checks:{'開いていても、手順の順を違えると照合できない':s=>s.steps.length===4&&s.result&&!s.closed&&!s.result.confirmed,
    '倉庫が閉まっている間は前の台帳を保つ':s=>s.steps.length===4&&s.result&&s.closed&&s.result.book.size===1,
    '倉庫を読んでから写し、台帳で照合する':s=>s.result?.confirmed},
};
export const workshopBatchesAndArchives={
  'workshop-joined-batches':playEvents([work,areas,stones,combine]),
  'workshop-archive-api':playEvents([named,retry,verify,workflow]),
};
