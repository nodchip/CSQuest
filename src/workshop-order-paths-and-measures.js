import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const jobStart=()=>({tick:0,starts:{},results:{},blocked:false});
const jobTimes={A:3,B:1,C:1};
const firstActions={
  prompt:'Aは2と3を掛けて三刻、BはAの答えに1を足して一刻、Cは4と5を足して一刻です。AとCは違う台を使います。先に進められる札から仕事に載せよう。',
  controls:{A:'掛け算のAを始める',B:'Aの答えを使うBを始める',C:'別の足し算Cを始める',tick:'仕事を一刻進める',reset:'三つの札を初めに戻す'},
  start:jobStart,
  send(s,a){
    if(a==='reset')return {...jobStart(),note:'三つの札を初めに戻しました。'};
    if(a==='tick'){
      const tick=s.tick+1;
      const ready={A:2*3,B:(s.results.A??0)+1,C:4+5};
      const finished=Object.keys(s.starts).filter(name=>tick-s.starts[name]===jobTimes[name]);
      const results={...s.results,...Object.fromEntries(finished.map(name=>[name,ready[name]]))};
      return {...s,tick,results,note:'時計を一刻進めました。'};
    }
    if(Object.hasOwn(s.starts,a))return {...s,note:'その札の仕事はすでに始まっています。'};
    if(a==='B'&&!Object.hasOwn(s.results,'A'))return {...s,blocked:true,note:'Aの答えがまだないので、Bは待っています。'};
    const other=a==='B'?'C':a==='C'?'B':null;
    if(other&&s.starts[other]===s.tick)return {...s,note:'足し算の台は使われています。次の刻に試しましょう。'};
    return {...s,starts:{...s.starts,[a]:s.tick},note:a+'の仕事を台に載せました。'};
  },
  read:s=>[['終えた刻',s.tick],['Aの答え',s.results.A??'まだない'],['Bの答え',s.results.B??'まだない'],['Cの答え',s.results.C??'まだない'],
    ['A・B・Cを始めた刻',['A','B','C'].map(name=>Object.hasOwn(s.starts,name)?s.starts[name]+1:'まだ').join('、')]],
  checks:{'BがAの答えを待つか試す':s=>s.blocked,
    'AとCを同じ刻に始めてCを仕上げる':s=>s.starts.A===s.starts.C&&s.results.C===9,
    'A・B・Cを仕上げる':s=>s.results.A===6&&s.results.B===7&&s.results.C===9},
};
const versioned=measurement('Aは6、Cは9を、同じ名前の棚に置く予定です。その間にBがAの答えに1を足します。Cが先に作業を終えたとき、同じ棚へすぐ書く場合と、仮の置き場を分けてから最後に棚へ書く場合を比べよう。',
  [['method','AとCで使う置き場',{shared:'仮の置き場も同じ棚を使う',separate:'仮の置き場を一つずつ取り、最後に棚へ写す'}],['finish','計算が先に終わる札',{C:'Cが先',A:'Aが先'}]],({method,finish})=>{
    const results={A:2*3,C:4+5};
    const order=finish==='C'?['C','A']:['A','C'];
    const stable=method==='separate';
    const read=stable||finish==='C'?results.A:results.C;
    return [['計算を終えた順',order.join('、')],['Bが使えた数',read],['Bの答え',read+1],
      ['みんなが最後に棚で読んだ数',stable?results.C:results[order.at(-1)]]];
  },['shared','separate'].flatMap(method=>['C','A'].map(finish=>({method,finish}))));
const lineWork=measurement('同じ数の足し算と掛け算を、一本の列か、別々に進む二本の列へ置きます。先の答えを待つ条件を入れ、何枚の札をどう分ければ先に終わるか比べよう。',
  [['chains','札を並べる列',{one:'一本ですべての答えをつなぐ',two:'二本を別々につなぐ'}],['sets','並べる束',{small:'十組',large:'百組'}]],({chains,sets})=>{
    const groups=sets==='small'?10:100;
    const costs=[1,3,1,3];
    const lanes=chains==='one'?[costs]:[costs.slice(0,2),costs.slice(2)];
    const time=Math.max(...lanes.map(items=>items.reduce((sum,value)=>sum+value,0)*groups));
    return [['札の枚数',groups*costs.length],['それぞれの列を終えるまで',time+'刻'],['使った道具','足し算台と掛け算台']];
  },['one','two'].flatMap(chains=>['small','large'].map(sets=>({chains,sets}))));
const confirmOrders=measurement('二枚目の札が先にできても、目印が決まるまで棚には書けません。道の予想が外れたとき、先に出た答えをそのまま書く場合と、先の結果を確かめてから棚へ書く場合で、最後の数を比べよう。',
  [['route','先に考えた道',{matches:'予想と同じ道へ進む',wrong:'予想と違う道に進む'}],['rule','棚に書く決まり',{early:'できた答えをすぐ書く',later:'先に道を確かめる'}]],({route,rule})=>{
    const guessed=9,actual=route==='matches'?guessed:7;
    const retained=rule==='early'?guessed:actual;
    return [['台で先に出た答え',guessed],['棚で最後に読めた数字',retained],['正しい道の答えと照合',retained===actual?'数字が合った':'違う道の数が残った']];
  },[{route:'matches',rule:'early'},{route:'wrong',rule:'early'},{route:'wrong',rule:'later'}]);
const orderEvents=playEvents([firstActions]);
const orderMeasures=changingConditions([versioned,lineWork,confirmOrders]);
const orderType=i=>i?orderMeasures:orderEvents;
const orderIndex=i=>Math.max(0,i-1);

const actorStart=input=>({input,other:3,reg:0,next:0,list:[],stopped:false});
const actorMoves=['最初の棚の数を皿へ移す','皿の数に一つ足す','零なら五番へ進む','二番目の棚へ書く','そのまま次の札へ進む','台を止める'];
function advanceActor(state,{safe=true}={}){
  if(state.stopped)return safe?state:{...state,other:0};
  const {next}=state;
  const s={...state,next:next+1,list:[...state.list,next]};
  if(next===0)s.reg=state.input;
  if(next===1)s.reg=(state.reg+1)%16;
  if(next===2&&!state.reg)s.next=5;
  if(next===3)s.other=s.reg;
  if(next===5)s.stopped=true;
  return s;
}
const actorView=s=>[['通った棚',s.list.join('、')||'まだ手を付けていない'],['次に読む札',s.stopped?'止まった':s.next+'番'],
  ['最初の棚の数',s.input],['作業皿の数',s.reg],['二番目の棚の数',s.other]];
const actorWire=measurement('台が止まったときに、書く合図が残っていると棚の数を変えてしまいます。最初の棚は7。止まったときに書く合図を出す場合と、出さない場合を比べよう。',
  [['stop','台を止めたあとの合図',{hold:'書く合図も残しておく',off:'書く合図を止める'}]],({stop})=>{
    let state=actorStart(7);
    while(!state.stopped)state=advanceActor(state);
    return actorView(advanceActor(state,{safe:stop==='off'}));
  },[{stop:'hold'},{stop:'off'}]);
function actorScenario(input){
  const start=()=>actorStart(input);
  return {
    prompt:input===7?'最初の棚は7、二番目の棚は3です。札を順に進め、零でないときに何番の札を読むか確かめ、答えを書いて止めよう。':
      '最初の棚は15です。作業皿は16になると零に戻ります。札を一枚ずつ進め、二番目の棚がどのままになるか見よう。',
    controls:{tick:'台を一枚ぶん進める',reset:'最初の棚だけ残して戻す'},
    start,
    send(s,a){
      if(a==='reset')return {...start(),note:'最初の棚だけ残し、台を戻しました。'};
      const next=advanceActor(s);
      return {...next,note:next===s?'台は止まっています。':actorMoves[s.next]+'ところまで進めました。'};
    },
    read:actorView,
    checks:{'最初の棚から数を読んだところ':s=>s.next===1,
      '足してから分かれ道を選んだところ':s=>s.list.at(-1)===2,
      '台が止まったときの二番目の棚':s=>s.stopped&&s.other===(input===7?8:3)},
  };
}
const compareActors=measurement('初めの数を7と15に置き替え、同じ台を止まるまで動かしてみます。通った札の順、変わった皿と棚、元の棚にその数が残るかを照合しよう。',
  [['input','最初の棚の数',{7:'7',15:'15'}]],({input})=>{
    let state=actorStart(Number(input));
    while(!state.stopped)state=advanceActor(state);
    return actorView(state);
  },[{input:7},{input:15}]);
const actorModel=changingConditions([actorWire,compareActors]);
const actorScenes=[actorScenario(7),actorScenario(15)];
const actorEvents=playEvents(actorScenes);
const actorType=i=>i===0||i===3?actorModel:actorEvents;
const actorIndex=i=>[0,0,1,1][i];

const arrivalClocks={first:{base:[1,2,2],wait:[[5,6],[4,8],[2,3]],length:0.8},second:{base:[1,2,3],wait:[[3,4],[2,5],[2,5]],length:1}};
const clockNames={first:'はじめの計算台',second:'もう一台の計算台'};
const totals=[60,30,10];
const serialCounts=id=>{
  const host=arrivalClocks[id];
  const base=host.base.map((value,i)=>value*totals[i]);
  const stops=host.wait.map(([count,ticks])=>count*ticks);
  const total=[...base,...stops].reduce((sum,value)=>sum+value,0);
  return {base,stops,total};
};
const baseClocks=measurement('注文は六十枚が計算、三十枚が棚の読み書き、十枚が道を選ぶ仕事です。同じ百枚を二つの台へ渡し、何刻かかったかを札の種類ごとに数えよう。',
  [['clock','計算台',clockNames]],({clock})=>{
    const {base}=serialCounts(clock);
    return [['計算の札',base[0]+'刻'],['読み書きの札',base[1]+'刻'],['道を選ぶ札',base[2]+'刻'],
      ['待ちを除く全部',base.reduce((sum,value)=>sum+value,0)+'刻']];
  },Object.keys(clockNames).map(clock=>({clock})));
const waitingClocks=measurement('台のそばの控えに札や数がないと待ちます。進む道の予想が外れた場合にも時間が増えます。どの待ちが何刻増えたか、両方の台で数えよう。',
  [['clock','計算台',clockNames]],({clock})=>{
    const {stops,total}=serialCounts(clock);
    return [['札を待った刻',stops[0]],['数を待った刻',stops[1]],['道を選び直した刻',stops[2]],['全部でかかった刻',total]];
  },Object.keys(clockNames).map(clock=>({clock})));
const meanClocks=measurement('使った刻を、完了した札一枚あたりにします。最初に使った百枚で割る場合と、種類の三つで割る場合では、どちらが「札一枚あたり」になるか見比べよう。',
  [['clock','計算台',clockNames],['measure','数を割るもの',{jobs:'完了した札の枚数',kinds:'札の種類の数'}]],({clock,measure})=>{
    const {total}=serialCounts(clock);
    const divisor=measure==='jobs'?totals.reduce((sum,value)=>sum+value,0):totals.length;
    return [['全部でかかった刻',total],['割って出した数',Number((total/divisor).toFixed(2))],['数が表すもの',measure==='jobs'?'一枚の札あたりの刻':'一種類あたりで、一枚あたりは分からない']];
  },Object.keys(clockNames).flatMap(clock=>['jobs','kinds'].map(measure=>({clock,measure}))));
const wallClock=measurement('二つの台では、時計の一刻の長さが違います。両方の注文が終わるまでを測り、待ちが二刻重なっていたときに同じ刻を二度数えない場合も試すよ。',
  [['clock','計算台',clockNames],['wait','待ち時間の扱い',{apart:'待ちが重ならない',same:'二刻は同時に待っていた'}]],({clock,wait})=>{
    const {total}=serialCounts(clock);
    const effective=total-(wait==='same'?2:0);
    const length=arrivalClocks[clock].length;
    return [['一刻の長さ',length+'目盛り'],['同じ刻を一度ずつ数えた合計',effective],['時計で測った長さ',Number((effective*length).toFixed(2))+'目盛り']];
  },Object.keys(clockNames).flatMap(clock=>['apart','same'].map(wait=>({clock,wait}))));

const benches={first:{time:2,power:9,space:128,road:16,delays:[12,22,50]},second:{time:2.5,power:5,space:64,road:8,delays:[18,23,30]}};
const labels={first:'双葉の台',second:'銀葉の台'};
const amounts={full:'千通の知らせ',half:'五百通の知らせ'};
function compareBench(bench,amount){
  const trial=benches[bench];
  const count=amount==='full'?1000:500;
  const sample=trial.delays.flatMap((delay,i)=>Array([0.6,0.34,0.06][i]*count).fill(delay));
  const elapsed=trial.time*count/1000;
  return {count,elapsed,rate:count/elapsed,median:sample[Math.ceil(count*0.5)-1],late:sample[Math.ceil(count*0.95)-1],
    energy:trial.power*elapsed,space:trial.space,road:trial.road*count/1000};
}
const traffic=measurement('千通の知らせを両方の台に頼み、同じ長さの間に何通渡せるかと、多くの知らせが返るまでどれくらい待つかを別々に測ってね。五百通で頼む場合も比べよう。',
  [['bench','知らせを届ける台',labels],['amount','知らせの束',amounts]],({bench,amount})=>{
    const s=compareBench(bench,amount);
    return [['届けた数',s.count],['一刻あたりに届けた数',s.rate],['半分が届くまで',s.median+'目盛り'],['百通のうち九十五通が届くまで',s.late+'目盛り']];
  },Object.keys(labels).flatMap(bench=>Object.keys(amounts).map(amount=>({bench,amount}))));
const energy=measurement('同じ千通を届ける間に使った力を測ります。一刻あたりに使った力と、全部を届けるまでの長さを掛け、途中の待ちを入れた場合の変化も比べよう。',
  [['bench','知らせを届ける台',labels],['pause','いつから測るか',{work:'届ける仕事を始めてから',wait:'準備を一刻待つところから'}]],({bench,pause})=>{
    const s=compareBench(bench,'full');
    const duration=s.elapsed+(pause==='wait'?1:0);
    const power=benches[bench].power;
    const used=duration*power;
    return [['かかった長さ',duration+'刻'],['一刻あたりの力',power+'目盛り'],['使った力の合計',used+'目盛り'],
      ['百通あたりに使った力',used*100/s.count+'目盛り']];
  },Object.keys(labels).flatMap(bench=>['work','wait'].map(pause=>({bench,pause}))));
const workloadLimits=measurement('掲示板の注文は、百通のうち九十五通へ35目盛り以内、札の置き場は100枠まで、一刻に400通以上です。台を替え、どの条件を外れるか見よう。',
  [['bench','知らせを届ける台',labels]],({bench})=>{
    const s=compareBench(bench,'full');
    const missing=[s.late>35?'知らせが間に合わない':null,s.space>100?'置き場が足りない':null,s.rate<400?'一刻に届ける数が足りない':null].filter(Boolean);
    return [['大半が届くまで',s.late+'目盛り'],['必要な置き場',s.space+'枠'],['道へ送った札の束',s.road],['足りない条件',missing.join('、')||'三つとも守れた']];
  },Object.keys(labels).map(bench=>({bench})));
const repeatScope=measurement('台を比べるときは同じ数の知らせを頼みます。台だけを調べる場合と道の先にも目印を置く場合で、何が数に入るか比べ、二回とも予定の数が届くか確認しよう。',
  [['bench','知らせを届ける台',labels],['where','調べる範囲',{only:'台の中だけ',whole:'台の外の道の先まで'}]],({bench,where})=>{
    const s=compareBench(bench,'full');
    const results=[s.count,s.count];
    const time=s.elapsed+(where==='whole'?0.25:0);
    return [['二回の控え',results.join('、')+'通'],['時計に入れた長さ',time+'刻'],['道の先の控え',where==='whole'?s.road+'束':'台だけを測った']];
  },Object.keys(labels).flatMap(bench=>['only','whole'].map(where=>({bench,where}))));

function stitch(prompts,type,index){
  return {prompts,start:i=>type(i).start(index(i)), controls:i=>type(i).controls(index(i)),
    apply:(s,a,i)=>type(i).apply(s,a,index(i)),view:(s,i)=>type(i).view(s,index(i)),
    complete:(i,s)=>type(i).complete(index(i),s),pending:(i,s)=>type(i).pending(index(i),s)};
}
export const workshopOrderPathsAndMeasures={
  'workshop-run-the-independent-orders-first':stitch([firstActions.prompt,versioned.prompt,lineWork.prompt,confirmOrders.prompt],orderType,orderIndex),
  'workshop-connect-the-control-and-data-path':stitch([actorWire.prompt,actorScenes[0].prompt,actorScenes[1].prompt,compareActors.prompt],actorType,actorIndex),
  'workshop-count-the-clocks-that-each-order-needs':changingConditions([baseClocks,waitingClocks,meanClocks,wallClock]),
  'workshop-compare-speed-with-energy-and-space':changingConditions([traffic,energy,workloadLimits,repeatScope]),
};
