import {observe,orders,target} from './workshop-ordered-memory.js';
import {playEvents} from './workshop-measurements.js';

const keeper={free:'鍵掛け',take:'取り出す係',put:'部品を入れる係'};
const lockStatus=s=>[['鍵を持つ人',keeper[s.owner]],['箱の部品',s.parts+'個']];
const monitor={
  prompt:'取り出す係が鍵で箱を開けると、部品はまだありません。鍵を持ったままで待つ場合と、鍵を放して待つ場合に、入れる係が部品を置けるか試そう。',
  controls:{hold:'取り出す係が鍵を取って箱を見る',wait:'鍵を放して待つ',put:'入れる係が鍵を使って部品を置く',
    reset:'空の箱に戻す'},
  start:()=>({owner:'free',parts:0,blocked:false}),
  send(s,a){
    if(a==='reset')return {...monitor.start(),note:'空の箱に戻した。'};
    if(a==='hold')return {...s,owner:'take',blocked:false,note:'取り出す係が箱を見た。'};
    if(a==='wait')return {...s,owner:'free',blocked:false,note:'鍵を掛け、部品を待っている。'};
    if(s.owner==='take')return {...s,blocked:true,note:'取り出す係が鍵を持つ間は、部品を入れられない。'};
    return {...s,owner:'free',parts:1,blocked:false,note:'入れる係が鍵を使って部品を一つ置いた。'};
  },
  read:s=>[...lockStatus(s),['部品を入れる仕事',s.blocked?'鍵が渡らず進まない':s.parts?'部品を置けた':'まだ始めていない']],
  checks:{'鍵を持ったままでは部品を入れられない':s=>s.blocked&&s.parts===0,
    '鍵を放すと部品を置ける':s=>s.parts===1},
};

const guard={
  prompt:'部品が来たときも、まだ部品が来ないときも、合図が届くことがあります。合図のあとに箱の中を確かめ、部品がある場合だけ取り出そう。',
  controls:{empty:'部品なしで合図を鳴らす',put:'部品を入れてから合図を鳴らす',check:'鍵を取って中を確かめる',
    take:'部品を一つ取る',reset:'箱が空の状態に戻す'},
  start:()=>({signaled:false,parts:0,checked:false,taken:false}),
  send(s,a){
    if(a==='reset')return {...guard.start(),note:'箱が空の状態に戻した。'};
    if(a==='empty'||a==='put')return {signaled:true,parts:a==='put'?1:0,checked:false,taken:false,note:'合図が届いた。'};
    if(a==='check'&&s.signaled)return {...s,checked:true,note:s.parts?'部品が一つある。':'箱が空なので、鍵を放してまた待つ。'};
    if(a==='take'&&s.checked&&s.parts)return {...s,parts:0,taken:true,note:'部品を一つ取り出した。'};
    return {...s,note:'先に合図を聞き、鍵を取って部品があるか確かめよう。'};
  },
  read:s=>[['箱の部品',s.parts+'個'],['取り出す係',s.taken?'部品を取った':s.checked?s.parts?'部品を取れる':'空なのでまた待つ':
    s.signaled?'合図を聞いたところ':'合図を待っている']],
  checks:{'合図が来ても空ならまた待つ':s=>s.checked&&!s.parts&&!s.taken,
    '部品が入っていると確認してから取る':s=>s.taken},
};
const notification={
  prompt:'入れる係は部品を置いて合図を鳴らしますが、鍵はまだ持っています。取り出す係がその時点で箱を開けられるか試し、鍵が戻ったあとと比べよう。',
  controls:{notify:'入れる係が部品を置き、鍵を持ったまま合図を鳴らす',unlock:'入れる係が鍵を戻す',
    inspect:'取り出す係が鍵を手に取る',reset:'部品を置く前に戻す'},
  start:()=>({owner:'free',parts:0,blocked:false}),
  send(s,a){
    if(a==='reset')return {...notification.start(),note:'集める前に戻した。'};
    if(a==='notify')return {owner:'put',parts:1,blocked:false,note:'合図が届いたが、入れる係はまだ鍵を持っている。'};
    if(a==='unlock'&&s.owner==='put')return {...s,owner:'free',blocked:false,note:'入れる係が鍵を戻した。'};
    if(a==='inspect'&&s.owner==='put')return {...s,blocked:true,note:'取り出す係にはまだ鍵が渡らない。'};
    if(a==='inspect'&&s.parts)return {...s,owner:'take',blocked:false,note:'取り出す係が鍵を取り、部品を確かめた。'};
    return {...s,note:'まず入れる係が部品を用意しよう。'};
  },
  read:s=>[...lockStatus(s),['取り出す係',s.blocked?'合図を聞いたが鍵を待っている':s.owner==='take'?'鍵を取って箱を開けた':'まだ箱を開けていない']],
  checks:{'合図だけでは鍵は移らない':s=>s.blocked&&s.owner==='put','鍵が戻ってから箱を開く':s=>s.owner==='take'},
};
const life={
  prompt:'取り出す係を呼び、部品が届くまで待ってもらいます。部品を渡した直後と、係が仕事を終えた後に、受付で終了を確認できるか試そう。',
  controls:{start:'取り出す係に仕事を始めてもらう',add:'部品を届ける',finish:'取り出す係の仕事を終える',
    confirm:'受付で係の終了を確かめる',reset:'係が仕事を始める前に戻す'},
  start:()=>({phase:0,confirmed:false}),
  send(s,a){
    if(a==='reset')return {...life.start(),note:'係が仕事を始める前に戻した。'};
    if(a==='confirm')return {...s,confirmed:true,note:'係の状態を受付で確かめた。'};
    const next={start:1,add:2,finish:3}[a];
    return next===s.phase+1?{phase:next,confirmed:false,note:'係の仕事を一つ進めた。'}:
      {...s,note:'先に係の仕事を順に進めよう。'};
  },
  read:s=>[['係の状態',['仕事を始めていない','部品が届くのを待つ','部品を受け取って作業中','仕事を終えた'][s.phase]],
    ...(s.confirmed?[['受付の確認',s.phase===3?'終了を確認した':'終了はまだ確認できない']]:[])],
  checks:{'担当が空の箱を待つところを見る':s=>s.phase===1&&s.confirmed,
    '部品を届けても作業が残ることを見る':s=>s.phase===2&&s.confirmed,
    '係が終了したことを確認する':s=>s.phase===3&&s.confirmed},
};

const labels={Wx:'西が自分の帳面に1を書く',Ry:'西が東の帳面を読む',Wy:'東が自分の帳面に1を書く',Rx:'東が西の帳面を読む'};
const written={Ry:'Wx',Rx:'Wy'};
const directions=Object.keys(labels);
const sequential={
  prompt:'西と東の帳面はどちらも0です。二人とも自分の帳面に1を書いてから相手の帳面を読みます。二人の仕事をどんな順番で進めると、何が読めるか試そう。',
  controls:{...labels,reset:'両方の帳面を0に戻す'},
  start:()=>({order:[],blocked:false}),
  send(s,a){
    if(a==='reset')return {...sequential.start(),note:'両方の帳面を0に戻した。'};
    if(s.order.includes(a))return {...s,note:'この仕事はもう済んだ。'};
    if(written[a]&&!s.order.includes(written[a]))return {...s,blocked:true,note:'自分の帳面に書いてから、相手の帳面を読もう。'};
    return {order:[...s.order,a],blocked:false,note:'選んだ仕事を行った。'};
  },
  read:s=>{
    const [,west,east]=observe(s.order);
    return [['仕事の順',s.order.map(a=>labels[a]).join(' → ')||'まだ始めていない'],
      ['西が読んだ数',s.order.includes('Ry')?west:'まだ読んでいない'],
      ['東が読んだ数',s.order.includes('Rx')?east:'まだ読んでいない']];
  },
  checks:{'先に読もうとすると進めない':s=>s.blocked,
    '二人とも1を読む順を試す':s=>s.order.length===directions.length&&observe(s.order).slice(1).join(',')==='1,1',
    '片方だけが0を読む順を試す':s=>s.order.length===directions.length&&observe(s.order).slice(1).includes('0')},
};

const rules={none:'同じ帳面の読み書きに取り決めを設けない',together:'一つずつ共通の順で処理する',
  separate:'読み書きは一回ずつ行い、共通の順は約束しない'};
const guarantees={
  prompt:'二人が同時に帳面を扱う決まりを替え、何を約束できるか調べます。順が一つに決まる場合は、二人とも0を読める順があるか探します。',
  controls:rules,start:()=>({rule:null,zero:null}),
  send(s,rule){
    const zero=rule==='together'?orders(['Wx','Ry'],['Wy','Rx']).some(order=>observe(order).slice(1).join(',')==='0,0'):null;
    return {rule,zero,note:'選んだ決まりで、読み書きの結果をどこまで確かめられるか調べた。'};
  },
  read:s=>s.rule?[['決まりから言えること',s.rule==='none'?'同じ帳面を扱うときの結果を確約できない':
    s.rule==='separate'?'一回の読書きはまとまっていても、共通の順は約束されない':
      s.zero?'二人とも0を読む順がある':'二人とも0を読む順はない']]:[],
  checks:Object.fromEntries(Object.entries(rules).map(([rule,label])=>[label,s=>s.rule===rule])),
};

const transfer={
  prompt:'倉庫で数を記した札を、合図を見た係に渡します。札より先に合図を出す場合と、札を書いてから合図を出す場合を比べよう。読み手が合図だけを見るか、先に書かれた札も受け取るかで違います。',
  controls:{write:'数3を札に書く',signal:'先に書いた札を預けて合図を出す',loose:'合図だけを出す',
    read:'合図を読み、預けられた札を受け取る',look:'合図だけを確認する',reset:'札を書く前に戻す'},
  start:()=>({value:null,signal:null,reply:null}),
  send(s,a){
    if(a==='reset')return {...transfer.start(),note:'札を書く前に戻した。'};
    if(a==='write')return {...s,value:3,reply:null,note:'数を札に書いた。'};
    if(a==='signal'||a==='loose')return {...s,signal:{stamp:a==='signal',value:s.value},reply:null,note:'合図を出した。'};
    const reply=!s.signal?'合図はまだない':a==='read'&&s.signal.stamp&&s.signal.value!==null?'預けられた札の数3を受け取った':'合図は見えたが、札の数までは確かめられない';
    return {...s,reply,note:'合図と受け取れた札を確かめた。'};
  },
  read:s=>[['手元の札',s.value??'まだ書いていない'],['受け取ったもの',s.reply??'まだ見ていない']],
  checks:{'札より先に合図を出すと数は約束されない':s=>s.signal?.stamp&&s.signal.value===null&&s.reply?.includes('数までは'),
    '札を書いても、合図しか渡さない場合は数を約束できない':s=>s.signal&&!s.signal.stamp&&s.signal.value===3&&s.reply?.includes('数までは'),
    '札を書いて預ける合図を出し、受け取る':s=>s.reply?.includes('数3を受け取った')},
};

const benches={runes:'印を付ける台',guides:'受け渡し順の決まった台'};
const kind={send:'札を書いてから渡す合図',take:'合図を見てから札を受け取る',bare:'札を預けずに合図する'};
const bench={
  prompt:'二つの作業台に同じ手順を渡します。一方では札の順を印で伝え、もう一方では台に決められた順を使います。台と仕事を替え、何が必要か確かめよう。',
  controls:{...benches,...kind,test:'今の台で仕事をしたときの約束を点検する'},
  start:()=>({bench:'runes',kind:'send',result:null}),
  send(s,a){
    if(a==='runes'||a==='guides')return {...s,bench:a,result:null,note:'仕事を試す台を替えた。'};
    if(a!=='test')return {...s,kind:a,result:null,note:'台に渡す仕事を替えた。'};
    const column=s.bench==='runes'?1:2;
    const row={send:0,take:1,bare:2}[s.kind];
    const hasOrderMark=target.rows[row][column]!==target.rows[2][column];
    const result=s.kind==='bare'?'合図だけを通し、札の順までは約束しない':!hasOrderMark?'台に決められた受け渡し順を使う':
      s.kind==='send'?'送る札に、先に書いたことを示す印を付ける':'受け取る札に、合図を先に見たことを示す印を付ける';
    return {...s,result,note:'台ごとに、合図と札の順をどう守るか点検した。'};
  },
  read:s=>[['台',benches[s.bench]],['仕事',kind[s.kind]],['台の使い方',s.result??'まだ点検していない']],
  checks:{'印の台で、送る側の仕事を確かめる':s=>s.result&&s.bench==='runes'&&s.kind==='send',
    '印の台で、受け取る側の仕事を確かめる':s=>s.result&&s.bench==='runes'&&s.kind==='take',
    '別の台で同じ受け渡しを確かめる':s=>s.result&&s.bench==='guides'&&s.kind==='take',
    '合図だけでは札の順を約束できないことを確かめる':s=>s.result&&s.kind==='bare'},
};

export const workshopLocksAndOrder={
  'workshop-guarded-tray':playEvents([monitor,guard,notification,life]),
  'workshop-ordered-memory':playEvents([sequential,guarantees,transfer,bench]),
};
