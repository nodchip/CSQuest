import {adapt,bell,invalid,red,relay,timer} from './workshop-two-news-sources.js';
import {messages,observe} from './workshop-signal-subscriptions.js';
import {playEvents} from './workshop-measurements.js';

const feeds={bell,timer,red,invalid};
const feedLabels={bell:'鐘から青の板へ',timer:'予約の刻から青の板へ',red:'鐘から赤の板へ',invalid:'行き先が緑の板になっている札'};
const totals=result=>[['青の板',result.totals.blue],['赤の板',result.totals.red]];
const flow={
  prompt:'鐘と予約の刻では、書き方が違う札が届きます。共通の書き方にそろえる役と、板を書き替える係をつなぎ、どちらからでも知らせが届くようにしよう。',
  controls:{normalize:'札を同じ書き方に直す役をつなぐ',listen:'板を書き替える係をつなぐ',
    bell:'鐘の札を送る',timer:'予約の刻の札を送る'},
  start:()=>({normalized:false,listener:false,last:null}),
  send(s,a){
    if(a==='normalize')return {...s,normalized:true,last:null,note:'札の書き方をそろえる役をつないだ。'};
    if(a==='listen')return {...s,listener:true,last:null,note:'板に書く係をつないだ。'};
    const raw=feeds[a],message=s.normalized?adapt(raw):null;
    const result=message&&s.listener?relay([raw]):null;
    return {...s,last:{a,message,result},note:!message?'札の書き方がそろっていない。':
      result?'中継の係から知らせが届き、板の数が変わった。':'札は読めたが、板に書く係がいない。'};
  },
  read:s=>[['札を直す係',s.normalized?'つないだ':'つないでいない'],['板を書く係',s.listener?'つないだ':'つないでいない'],
    ...(s.last?[['届いた札',feedLabels[s.last.a]],['直した札の数',s.last.message?.amount??'札を直していない'],
      [s.last.result?'青の板に足した数':'板の数',s.last.result?s.last.result.totals.blue:'変わらない']]:[])],
  checks:{'書き方をそろえずに送ると更新されない':s=>s.last&&!s.last.message,
    '鐘の札を直して板に届ける':s=>s.last?.a==='bell'&&s.last.result?.totals.blue===1,
    '予約の札も同じ仕組みで届ける':s=>s.last?.a==='timer'&&s.last.result?.totals.blue===2},
};

const boardRows=result=>result.trace.map(([from,to,amount,after,deliverer],index)=>[
  String(index+1)+'番目',from.replace('予約した処理','予約の刻')+' → '+to+'に'+amount+'を足して'+after+'（届けたのは'+deliverer.replace('中継器','中継の係')+'）',
]);
const arrivals={
  prompt:'鐘と予約の刻の両方から青の板に知らせが来ます。一方は1、もう一方は2を足します。赤の板への札も届くので、もとの送り主と、板に札を届ける係を見比べてね。',
  controls:{bell:'鐘から青の板に札を送る',timer:'予約の刻から青の板に札を送る',red:'鐘から赤の板に札を送る',reset:'二枚の板を0に戻す'},
  start:()=>({arrivals:[]}),
  send(s,a){
    if(a==='reset')return {...arrivals.start(),note:'二枚の板を0に戻した。'};
    return {arrivals:[...s.arrivals,a],note:'札の送り主、届け先、足す数を確かめてから板を書き替えた。'};
  },
  read:s=>{
    const result=relay(s.arrivals.map(a=>feeds[a]));
    return [...totals(result),...boardRows(result)];
  },
  checks:{'鐘から青に1を足す':s=>s.arrivals.includes('bell'),
    '予約の刻から青に2を足す':s=>s.arrivals.includes('timer'),
    '鐘から赤に1を足す':s=>s.arrivals.includes('red')},
};
const schedule={
  prompt:'鐘二つと予約の知らせを届ける順に並べてね。予約の知らせが赤の板の知らせより先の場合と後の場合を試します。行き先が分からない札も一緒に送り、板が変わらないことを確かめよう。',
  controls:{bell:'青の板の鐘の札を置く',timer:'予約の札を置く',red:'赤の板の鐘の札を置く',
    reset:'並べた札を外す',test:'並べた順に届ける'},
  start:()=>({steps:[],result:null}),
  send(s,a){
    if(a==='reset')return {...schedule.start(),note:'札をすべて外した。'};
    if(a!=='test')return {steps:s.steps.includes(a)?s.steps:[...s.steps,a],result:null,note:'順に札を置いた。'};
    if(s.steps.length!==3)return {...s,note:'三枚の札を並べてから届けよう。'};
    return {...s,result:relay([...s.steps.map(key=>feeds[key]),invalid]),note:'順に札を届けた。行き先が分からない札は除いた。'};
  },
  read:s=>[['札の順番',s.steps.map(key=>feedLabels[key]).join(' → ')||'まだ並べていない'],
    ...(s.result?[...boardRows(s.result),...totals(s.result),['行き先が分からない札',s.result.trace.length===3?'板には反映されなかった':'板に反映された']]:[])],
  checks:{'予約の札が赤の鐘より先の場合を試す':s=>s.result&&s.steps.indexOf('timer')<s.steps.indexOf('red'),
    '赤の鐘が予約の札より先の場合を試す':s=>s.result&&s.steps.indexOf('red')<s.steps.indexOf('timer')},
};

const receivers={north:'北',south:'南',late:'北'};
const titles={north:'最初の北の係',south:'南の係',late:'途中からの北の係'};
function listen(actions){
  const bus=new EventTarget(),received={north:[],south:[],late:[]},stops=new Map();
  let delivered=0,message=null;
  for(const a of actions){
    if(a==='next'){
      const row=messages[delivered];
      if(row){
        const [board,amount]=row;
        message={board,amount};
        bus.dispatchEvent(new CustomEvent('delivery',{detail:message}));
        delivered++;
      }
    }else if(a==='stop'){
      stops.get('north')?.();
      stops.delete('north');
    }else if(!stops.has(a)){
      stops.set(a,observe(bus,receivers[a],total=>received[a].push(total)));
    }
  }
  const active=[...stops.keys()];
  for(const stop of stops.values())stop();
  return {received,active,delivered,message};
}
const show=values=>values.join(' → ')||'届いていない';
const send=(s,action)=>{
  const actions=[...s.actions,action];
  return {actions,...listen(actions),note:'知らせと、今の受け取り係を確かめた。'};
};
const initial=actions=>({actions,...listen(actions)});
const register={
  prompt:'同じ仕掛けを北と南の板で使います。北の係だけの場合と、南の係も知らせを受け取るようにした場合で、三枚目までの知らせを届けて比べよう。',
  controls:{north:'北の受け取り係を登録',south:'南の受け取り係を登録',next:'次の知らせを一枚届ける',reset:'最初の知らせに戻す'},
  start:()=>initial([]),
  send:(s,a)=>a==='reset'?{...register.start(),note:'係の登録と届けた知らせを最初に戻した。'}:send(s,a),
  read:s=>[['届けた枚数',s.delivered],['北の係の控え',show(s.received.north)],['南の係の控え',show(s.received.south)]],
  checks:{'北だけに登録して三枚届ける':s=>s.delivered===3&&s.received.north.length>0&&s.received.south.length===0,
    '南にも登録し、北と南の係がそれぞれ受け取る':s=>s.delivered===3&&s.received.north.length>0&&s.received.south.length>0},
};

const collection={
  prompt:'北の板に足す数だけを控えます。順に来た札の数をすべて足してから北の札を見る場合と、北に足す札だけを先に残す場合を比べよう。',
  controls:{before:'届いた数を全部足してから北を選ぶ',after:'北に足す札だけ選んでから数える'},
  start:()=>({result:null,mode:null}),
  send(s,mode){
    const sample=messages.slice(0,4);
    let total=0;
    const result=mode==='after'?listen(['north',...sample.map(()=>'next')]).received.north:sample.flatMap(([board,amount])=>{
      total+=amount;
      return board==='北'&&amount>0?[total]:[];
    });
    return {mode,result,note:'選別と足し算の順を替えて、北の係に届く合計を調べた。'};
  },
  read:s=>s.result?[['北の係に見えた数字',show(s.result)]]:[],
  checks:{'先に全部足すとどんな数になるかを見る':s=>s.mode==='before','先に選んでから足す':s=>s.mode==='after'},
};

const reading=s=>[['最後の知らせ',s.message?s.message.board+'の板に '+s.message.amount:'まだ届けていない'],
  ...Object.entries(s.received).map(([key,values])=>[titles[key],show(values)])];
const observeValues={
  prompt:'北の係に、正の数だけを届けます。北と南の知らせを一枚ずつ渡し、どれが北の控えに入るか見よう。最後の札を届ける前に北の係の受け取りを止めてね。',
  controls:{next:'次の知らせを一枚届ける',stop:'北の係の受け取りを止める',reset:'北の係を登録し直し、最初に戻す'},
  start:()=>initial(['north']),
  send:(s,a)=>a==='reset'?{...observeValues.start(),note:'知らせを最初に戻した。'}:send(s,a),
  read:reading,
  checks:{'北に足す数が最初に届く':s=>s.delivered===1&&show(s.received.north)==='2',
    '負の数と南の札が控えに混ざらない':s=>s.delivered===3&&show(s.received.north)==='2',
    '次の北の札を足す':s=>s.delivered===4&&show(s.received.north)==='2 → 3',
    '北の係を止めると最後の札は届かない':s=>s.delivered===5&&!s.active.includes('north')&&show(s.received.north)==='2 → 3'},
};
const lifecycle={
  prompt:'北と南の係を最初に登録し、二枚届けたら別の北の係を登録します。四枚目のあとで最初の北の係だけを止め、最後の札が残りの係に届くか確かめよう。',
  controls:{north:'最初の北の係を登録',south:'南の係を登録',late:'途中からの北の係を登録',
    next:'次の知らせを一枚届ける',stop:'最初の北の係だけを止める',reset:'知らせと係の登録を最初に戻す'},
  start:()=>initial([]),
  send:(s,a)=>a==='reset'?{...lifecycle.start(),note:'知らせと係の登録を最初に戻した。'}:send(s,a),
  read:s=>[...reading(s),['今も受け取る係',s.active.map(key=>titles[key]).join('、')||'いない']],
  checks:{'途中で登録した北の係には過去の札が届かない':s=>s.delivered===2&&s.active.includes('late')&&s.received.late.length===0&&show(s.received.north)==='2',
    '南の係も自分の板の知らせを受け取る':s=>s.delivered>=3&&show(s.received.south)==='3',
    '最初の北の係だけを止め、途中の北の係には最後の札が届く':s=>s.delivered===5&&
      !s.active.includes('north')&&show(s.received.north)==='2 → 3'&&show(s.received.late)==='1 → 5'},
};

export const workshopReceptionDesks={
  'workshop-two-news-sources':playEvents([flow,arrivals,schedule]),
  'workshop-signal-subscriptions':playEvents([register,collection,observeValues,lifecycle]),
};
