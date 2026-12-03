import {handoffReplay} from './barrier.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const letters={a:'A',lamp:'灯',both:'A灯'};
const codeByte=x=>x.toString(16).toUpperCase().padStart(2,'0');
const showBytes=data=>Array.from(data,codeByte).join(' ');
const letterSize=measurement('知らせを箱へ入れるには、文字を小さな印に写します。「A」「灯」「A灯」で印の数がどう変わるか、写しと元の知らせを見比べよう。',
  [['letter','知らせの文字',letters]],({letter})=>{
    const entry=letters[letter];
    const bytes=new TextEncoder().encode(entry);
    return [['知らせの文字',[...entry].length],['箱に入れた印',showBytes(bytes)],['使った小さな印',bytes.length],
      ['箱から読み直した知らせ',new TextDecoder().decode(bytes)]];
  },Object.keys(letters).map(letter=>({letter})));
const colorOrders={normal:'赤、緑、青の順',flip:'青、緑、赤の順'};
const pixels=[[255,0,0],[0,255,0],[0,0,255],[255,255,255]];
const colorWords=['赤','緑','青','白'];
const colorRead=method=>pixels.map(rgb=>method==='normal'?rgb:[...rgb].reverse());
const pictureColor=measurement('四つの色を、三つの印ずつ箱に入れます。最初が赤と決まっている絵を、最初が青だと思って読むと、どの色が入れ替わるかな。',
  [['method','絵の印を読む順',colorOrders]],({method})=>{
    const colors=colorRead(method);
    const label=colors.map(rgb=>colorWords[pixels.findIndex(item=>item.every((value,i)=>value===rgb[i]))]);
    return [['箱の色の印',showBytes(pixels.flat())],['四つの場所で読んだ色',label.join('、')],['箱に入れた印の数',pixels.flat().length]];
  },[{method:'normal'},{method:'flip'}],
  ({method})=>workshopCanvasPicture('箱から読み直した四つの色',ctx=>{
    const colors=colorRead(method);
    colors.forEach((rgb,i)=>{
      ctx.fillStyle='rgb('+rgb.join(',')+')';
      ctx.fillRect(70+(i%2)*84,20+Math.floor(i/2)*50,70,42);
      ctx.strokeStyle='#385447';ctx.strokeRect(70+(i%2)*84,20+Math.floor(i/2)*50,70,42);
    });
  }));
const bellSamples=[0,1024,-1024,0];
const soundRead=measurement('鐘の音の大きさを四回記した札があります。音を元に戻すために、一つの数字を置く枠と、どのくらいの間隔で調べたかを別々に伝えよう。',
  [['tempo','同じ時間に調べた回数',{slow:'八千回',fast:'一万六千回'}],['width','数字を入れる枠',{narrow:'一枠',wide:'二枠'}]],({tempo,width})=>{
    const bytes=new Uint8Array(width==='wide'?8:4);
    const box=new DataView(bytes.buffer);
    if(width==='wide')bellSamples.forEach((value,i)=>box.setInt16(i*2,value,true));
    else bellSamples.forEach((value,i)=>box.setInt8(i,Math.max(-128,Math.min(127,value))));
    const rate=tempo==='slow'?8000:16000;
    const values=bellSamples.map((_,i)=>width==='wide'?box.getInt16(i*2,true):box.getInt8(i));
    return [['箱に入れた印',showBytes(bytes)],['読み戻した大きさ',values.join('、')],
      ['四回分を再生する長さ',1000*values.length/rate+'目盛り'],
      ['元の大きさと照合',values.every((value,i)=>value===bellSamples[i])?'全部同じ':'枠に入りきらず大きさが変わった']];
  },[{tempo:'slow',width:'narrow'},{tempo:'slow',width:'wide'},{tempo:'fast',width:'wide'}]);
const decodeBox=measurement('知らせ、絵、音の箱が届きました。札を見てどの道具で開けるか決めてね。箱だけを見て、全部を知らせとして読んだときにも正しく戻るか調べよう。',
  [['box','届いた箱',{notice:'知らせ',art:'絵',bell:'鐘の音'}],['rule','読むときの決まり',{all:'全部を知らせとして読む',marked:'箱の札に書いた決まりで読む'}]],({box,rule})=>{
    if(box==='notice')return [['読み取ったもの',new TextDecoder().decode(new TextEncoder().encode('A灯'))+'と読めた']];
    if(rule==='all'){
      const unreadable=box==='art'?Uint8Array.from(pixels.flat()):Uint8Array.of(0,0,0,4,0,252,0,0);
      return [['読み取ったもの',new TextDecoder().decode(unreadable).includes('\uFFFD')?'箱の中の印が知らせの決まりで読めなかった':'知らせとして読んだ']];
    }
    return [['読み取ったもの',box==='art'?colorWords.join('、')+'の四つを読めた':bellSamples.length+'個の大きさと再生の速さを読めた']];
  },['notice','art','bell'].flatMap(box=>['all','marked'].map(rule=>({box,rule}))));

const handoffStart=()=>({mode:'relaxed',history:[]});
const sendingLine={
  prompt:'荷を置く台と、そろったことを知らせる旗があります。荷を窓口で見られるようにしてから旗を上げる場合と、先に旗だけを上げる場合で、受け手が何を読めるか確かめよう。',
  controls:{weak:'旗だけを先に上げられる道で試す',strong:'荷が窓口に届いてから旗を上げる道で試す',
    write:'荷を送り手の台へ置く',signal:'荷がそろった旗を上げる',flush:'荷を共通の窓口に置く',poll:'受け手が旗を見る',read:'受け手が窓口の荷を読む'},
  start:handoffStart,
  send(s,a){
    if(a==='weak'||a==='strong')return {mode:a==='weak'?'relaxed':'ordered',history:[],note:'送り手の台と旗を最初に戻しました。'};
    const history=[...s.history,a];
    try{
      handoffReplay(s.mode,history);
      const notes={write:'荷を送り手の台へ置きました。',signal:'旗を上げました。',flush:'荷を共通の窓口へ移しました。',poll:'旗を確かめました。',read:'共通の窓口から荷を読みました。'};
      return {...s,history,note:notes[a]};
    }catch{
      return {...s,note:'旗が立ったか、いま荷を読めるかを確かめましょう。'};
    }
  },
  read:s=>{
    const current=handoffReplay(s.mode,s.history);
    return [['窓口の荷',current.data?'一つ届いた':'まだない'],['旗',current.flag?'上がった':'上がっていない'],
      ['受け手が読んだ数',current.result??'まだ読んでいない']];
  },
  checks:{'旗が先に上がって送り手の荷が読めないこと':s=>s.mode==='relaxed'&&handoffReplay(s.mode,s.history).result===0,
    '荷と旗がそろってから読み取ること':s=>s.mode==='ordered'&&handoffReplay(s.mode,s.history).result===1},
};
const matching=measurement('二番目の荷を待つ係に、まだ一番目の番号が届くことがあります。旗に書かれた番号が追いついたときだけ窓口の荷を使い、違うときは待とう。',
  [['ticket','受け手が見た番号',{old:'前の荷の1番',current:'今回の荷の2番'}]],({ticket})=>{
    const number=ticket==='old'?1:2;
    return [['旗にあった番号',number],['二番目の荷を読めるか',number===2?'読める':'今の荷はまだ読めない']];
  },[{ticket:'old'},{ticket:'current'}]);
const returnStart=()=>({number:1,read:false,answer:false,replaced:false,attempt:false});
const returnFlag={
  prompt:'受け手が一番目の荷を読み終えたら、送り手へ返事をします。返事より前と後で、次の荷へ置き替えられるか試してね。',
  controls:{read:'受け手が一番目の荷を読む',reply:'読み終えた番号を知らせる',next:'送り手が次の荷を置く'},
  start:returnStart,
  send(s,a){
    if(a==='next')return s.answer?{...s,number:2,replaced:true,note:'返事を受けて次の荷を置きました。'}:
      {...s,attempt:true,note:'まだ返事がないので置き替えません。'};
    if(a==='read')return {...s,read:true,note:'一番目の荷を読みました。'};
    if(a==='reply'&&s.read)return {...s,answer:true,note:'一番目を読み終えたと知らせました。'};
    return {...s,note:'先に荷を読みましょう。'};
  },
  read:s=>[['窓口にある荷の番号',s.number],['読み終えたという返事',s.answer?'届いた':'まだない']],
  checks:{'返事の前に置き替えられるか':s=>s.attempt&&!s.replaced,'返事を受けて二番目へ置き替える':s=>s.replaced},
};
const wraps=measurement('同じ窓口を二度使います。番号と読み終えた返事を確かめてから次へ移る場合と、古い返事を次の荷の返事だと思う場合とで、記録に何が残るか見よう。',
  [['sent','受け手から返った番号',{old:'前の荷への返事',new:'今回の荷への返事'}],['mode','送り手が確かめること',{safe:'番号がそろうまで次の荷を置かない',quick:'返事を見たら次の荷を置く'}]],({sent,mode})=>{
    const received=sent==='old'?1:2;
    const replace=received===2||mode==='quick';
    return [['いま窓口にある番号',replace?3:2],['いまの荷を読み終えたか',received===2?'読み終えた':'まだ読んでいない'],
      ['受け渡しの確認',replace&&received!==2?'読まないうちに次の荷に替わった':'読取りと置き替えの順を守れた']];
  },[{sent:'old',mode:'safe'},{sent:'old',mode:'quick'},{sent:'new',mode:'safe'}]);
const flags=playEvents([sendingLine,returnFlag]);
const handoffChecks=changingConditions([matching,wraps]);
const flagType=i=>i%2===0?flags:handoffChecks;
const flagIndex=i=>Math.floor(i/2);

const workers=['A','B','C','D'];
const gateVolumes={A:1,B:2,C:3,D:4};
const gateStart=()=>({ready:[],released:false,tried:false});
const gate={
  prompt:'四人が荷を用意したら、合図をそろえて門を開けます。何人かが先に着いても門を開けられるか試し、全員のあとで荷の合計を見よう。',
  controls:{...Object.fromEntries(workers.map(name=>[name,name+'の係が荷を用意する'])),open:'門を開けて荷を数える'},
  start:gateStart,
  send(s,a){
    if(a==='open')return s.ready.length===workers.length?{...s,released:true,note:'四人がそろい、門を開けました。'}:
      {...s,tried:true,note:'まだ荷を用意していない人がいるため、門は閉じています。'};
    if(s.ready.includes(a))return {...s,note:'その係の荷はすでにそろっています。'};
    return {...s,ready:[...s.ready,a],note:a+'の係が荷を用意しました。'};
  },
  read:s=>[['荷がそろった係',s.ready.join('、')||'まだなし'],['そろった人数',s.ready.length],
    ['門の向こうで数えた荷',s.released?s.ready.reduce((sum,id)=>sum+gateVolumes[id],0):'まだ数えていない']],
  checks:{'三人以下のときは門が開かない':s=>s.tried,'四人がそろってから荷を数える':s=>s.released},
};
const roundsStart=()=>({first:[],closed:false,second:[],total2:null,attempt:false});
const rounds={
  prompt:'次の荷が来ても、先の荷をまだ読んでいる人がいます。四人が読み終わる前に置き替えを試し、全員が読み終わってから次の荷で合計を出そう。',
  controls:{...Object.fromEntries(workers.map(name=>['first:'+name,name+'の係が一回目の控えを読む'])),
    replace:'一回目を片づけ、次の荷を置く',...Object.fromEntries(workers.map(name=>['second:'+name,name+'の係が二回目の荷を用意する'])),
    count:'二回目の荷を合わせる'},
  start:roundsStart,
  send(s,a){
    if(a==='replace')return s.first.length===workers.length?{...s,closed:true,note:'全員が読み終え、次の荷を置く準備に入りました。'}:
      {...s,attempt:true,note:'まだ一回目を読んでいる係がいます。'};
    if(a==='count')return s.second.length===workers.length?{...s,total2:s.second.reduce((sum,id)=>sum+gateVolumes[id]*2,0),note:'二回目の荷を合わせました。'}:
      {...s,note:'次の荷をまだ置いていない係がいます。'};
    const [phase,name]=a.split(':');
    if((phase==='first'&&s.closed)||(phase==='second'&&!s.closed))return {...s,note:'いま読める回と、次の荷を置けるかを確かめましょう。'};
    return {...s,[phase]:[...new Set([...s[phase],name])],note:name+'の係が'+(phase==='first'?'一回目の控えを読みました。':'次の荷を用意しました。')};
  },
  read:s=>[['一回目を読んだ人数',s.first.length],['今の回',s.closed?'二回目':'一回目'],
    ['一回目の合計',s.first.length?10:'まだ読んでいない'],['二回目の合計',s.total2??'まだない']],
  checks:{'一回目が読まれている間は置き替えられない':s=>s.attempt&&!s.closed,'二回目を全員で合わせる':s=>s.first.length===4&&s.total2===20},
};
const pairOrAll=measurement('一人から別の一人へ荷が届いたと知らせる場合と、四人の荷がそろってから全員が合計を読む場合を試します。置き場を一人だけが使うための鍵も、同じ役目か比べよう。',
  [['mode','使う合図',{pair:'送り手から受け手へ知らせる',lock:'置き場を借りる鍵を使う',group:'四人の合図をそろえる'}],['arrived','荷が届いている人数',{2:'二人',4:'四人'}]],({mode,arrived})=>{
    const ready=Number(arrived);
    const who={pair:'送り手と受け手',lock:'置き場を借りた一人',group:ready===4?'四人とも':'まだ全員を待っている'}[mode];
    return [['合図を受けて進める人',who],['全員の荷がそろったと分かるか',mode==='group'&&ready===4?'そろったと分かる':'この合図だけでは分からない']];
  },['pair','lock','group'].flatMap(mode=>[2,4].map(arrived=>({mode,arrived}))));
const missedGate=measurement('門が開くには、四人が一回ずつ着く必要があります。同じ係が二度決めても、四人そろったことにはなりません。今の回に着いた名前と人数を照らし合わせよう。',
  [['record','門で受け取った名前',{once:'A、B、C、D',twice:'A、B、B、C',late:'A、C、D'}]],({record})=>{
    const seen={once:['A','B','C','D'],twice:['A','B','B','C'],late:['A','C','D']}[record];
    return [['届いた合図の数',seen.length],['今の回に着いた人数',new Set(seen).size],['門',new Set(seen).size===4?'開いた':'あと一人を待つ']];
  },['once','twice','late'].map(record=>({record})));
const gateEvents=playEvents([gate,rounds]);
const gateMeasures=changingConditions([pairOrAll,missedGate]);
const gateType=i=>i<2?gateEvents:gateMeasures;
const gateIndex=i=>i%2;

const benchGroups={1:'一台',2:'二台',4:'四台',8:'八台',16:'十六台'};
const benchCounts=Object.keys(benchGroups).map(Number);
function countJobs(n,mode){
  const serial=8,parallel=92*(mode==='same'?1:n),traffic=n-1;
  const total=serial+parallel/n+traffic;
  return {serial,parallel,traffic,total};
}
const sameWork=measurement('最初に一人だけで八刻の準備をして、残りは92刻ぶんの仕事を分けます。台が増えると連絡も増えるので、台数を替え、同じ仕事を終える長さを比べよう。',
  [['count','開ける作業台',benchGroups]],({count})=>{
    const n=Number(count);
    const m=countJobs(n,'same');
    return [['準備',m.serial+'刻'],['分けた仕事に必要な時間',m.parallel/n+'刻'],['行き来する連絡',m.traffic+'刻'],['全部の長さ',m.total+'刻']];
  },benchCounts.map(count=>({count})));
const grows=measurement('今度は台を増やすたびに、その分だけ札も増やします。各台の仕事量を同じにしたとき、台一つの場合と八つの場合で、準備、連絡、終わるまでの長さを比べよう。',
  [['count','開ける作業台',benchGroups],['work','引き受ける札',{same:'いつも同じ束',grow:'台の数とともに増やす'}]],({count,work})=>{
    const n=Number(count),m=countJobs(n,work);
    return [['分ける前の仕事',m.parallel+'刻ぶん'],['一台あたりの仕事',m.parallel/n+'刻'],['全部の長さ',m.total+'刻']];
  },[{count:1,work:'grow'},{count:8,work:'grow'},{count:8,work:'same'}]);
const checkTraffic=measurement('八台と十六台で、同じ札の束を仕上げる仕事を試します。隣の係と連絡する時間も数える場合と、見積もりから外した場合を比べよう。',
  [['count','開ける作業台',{8:'八台',16:'十六台'}],['traffic','連絡を測るか',{full:'連絡も測る',none:'連絡は計らない'}]],({count,traffic})=>{
    const n=Number(count),m=countJobs(n,'same');
    const total=m.total-(traffic==='none'?m.traffic:0);
    return [['全部の長さとして書いた数',total+'刻'],['作業以外に含めた時間',traffic==='none'?'連絡を計っていない':m.traffic+'刻']];
  },[8,16].flatMap(count=>['full','none'].map(traffic=>({count,traffic}))));
const chooseGroup=measurement('千枚の札を早めに処理する日と、台を増やしたぶん札を引き受ける日があります。時計に書く数の意味を考え、どんな束と何台の組合せで試すかを切り替えよう。',
  [['work','知りたいこと',{same:'同じ束が先に終わるか',grow:'増やした束でも長く待たないか'}],['count','開ける台',{1:'一台',8:'八台'}]],({count,work})=>{
    const m=countJobs(Number(count),work);
    return [['終えた束',work==='same'?'一束':count+'束'],['全部の長さ',m.total+'刻'],['時計で確かめたもの',work==='same'?'同じ束を仕上げる時間':'台一つの仕事を保って束を増やした時間']];
  },['same','grow'].flatMap(work=>[1,8].map(count=>({work,count}))));

function mixExperiments(prompts,type,index){
  return {prompts,start:i=>type(i).start(index(i)),controls:i=>type(i).controls(index(i)),
    apply:(s,a,i)=>type(i).apply(s,a,index(i)),view:(s,i)=>type(i).view(s,index(i)),
    complete:(i,s)=>type(i).complete(index(i),s),pending:(i,s)=>type(i).pending(index(i),s)};
}
export const workshopLettersAndGatherings={
  'workshop-keep-a-message-picture-and-chime':changingConditions([letterSize,pictureColor,soundRead,decodeBox]),
  'workshop-show-the-flag-after-the-parcel-is-ready':mixExperiments([sendingLine.prompt,matching.prompt,returnFlag.prompt,wraps.prompt],flagType,flagIndex),
  'workshop-wait-for-everyone-before-opening-the-gate':mixExperiments([gate.prompt,rounds.prompt,pairOrAll.prompt,missedGate.prompt],gateType,gateIndex),
  'workshop-find-how-many-benches-to-open':changingConditions([sameWork,grows,checkTraffic,chooseGroup]),
};
