import {mroNext,mroStep} from './mro-merge.js';
import {playEvents} from './workshop-measurements.js';

const names={base:'点検板',light:'灯り板',record:'記録板',festival:'広場の板',mirror:'門の板',joined:'合わせ板'};
const jobs={base:'留め金を点検',light:'灯りを調整',record:'点灯を記録'};
const designs={base:[],light:['base'],record:['base'],festival:['light','record'],mirror:['record','light'],joined:['festival','mirror']};

function order(board,plans=designs){
  const parents=plans[board];
  const state={rows:[...parents.map(parent=>order(parent,plans)),parents].map(row=>[...row]),
    order:[],finished:false,conflict:false};
  while(!state.finished)mroStep(state,mroNext(state));
  return state.conflict?null:[board,...state.order];
}

const jobOrder=(boards,pass=true)=>boards.filter(board=>jobs[board]).slice(0,pass?undefined:1).map(board=>jobs[board]);

const build={
  prompt:'広場で使う板を準備します。灯り板と記録板は別々でも使うので、どちらにも点検板をつないでね。広場の板には灯り板と記録板をつなぎ、三つの仕事がそろうか動かして確かめよう。',
  controls:{light:'灯り板に点検板をつなぐ・外す',record:'記録板に点検板をつなぐ・外す',
    festival:'広場の板に灯り板と記録板をつなぐ・外す',test:'広場の板を動かす'},
  start:()=>({light:false,record:false,festival:false,results:null}),
  send(s,a){
    if(a!=='test')return {...s,[a]:!s[a],results:null,note:'板のつなぎ方を変えた。'};
    const plans={base:[],light:s.light?['base']:[],record:s.record?['base']:[],festival:s.festival?['light','record']:[]};
    return {...s,results:Object.fromEntries(['light','record','festival'].map(board=>[board,jobOrder(order(board,plans))])),
      note:'一枚ずつ動かし、できた仕事を確かめた。'};
  },
  read:s=>s.results?Object.entries(s.results).map(([board,actions])=>[names[board],actions.join(' → ')||'仕事なし']):
    [['灯り板',s.light?'点検板につないだ':'つないでいない'],['記録板',s.record?'点検板につないだ':'つないでいない'],
      ['広場の板',s.festival?'灯り板と記録板につないだ':'つないでいない']],
  checks:{'灯り板だけでも点検できる':s=>s.results?.light.includes(jobs.base),
    '記録板だけでも点検できる':s=>s.results?.record.includes(jobs.base),
    '広場の板で三つの仕事がそろう':s=>s.light&&s.record&&s.results?.festival.length===3},
};

function inspectBoards(prompt,controls,run,checks){
  return {prompt,controls,start:()=>({action:null,result:null}),send(s,action){
    const result=run(action);
    return {action,result,note:'板を動かして結果を確かめた。'};
  },read:s=>s.result?[['仕事の順',s.result]]:[],checks};
}
const textResult=(board,pass=true)=>jobOrder(order(board),pass).join(' → ');
const override=inspectBoards('灯り板と点検板のどちらにも「支度」という欄があります。灯り板を呼び、灯りの調整で止める場合と、続けて点検板に渡す場合を比べてね。',
  {stop:'灯り板だけで支度をする',pass:'灯り板から次の板へ仕事を渡す'},
  action=>textResult('light',action==='pass'),
  {'灯り板だけで止めた場合':s=>s.action==='stop','点検板まで仕事を渡した場合':s=>s.action==='pass'});
const precedence=inspectBoards('広場の板は灯り板を先に、門の板は記録板を先に使います。どちらも最後の点検は一度で済むでしょうか。両方を動かしてみよう。',
  {festival:'広場の板で支度をする',mirror:'門の板で支度をする'},textResult,
  {'広場の板で仕事を進める':s=>s.action==='festival','門の板で仕事を進める':s=>s.action==='mirror'});
const clash=inspectBoards('広場の板と門の板には、互いに逆の順番が決められています。広場の板だけを動かし、そのあと二つを合わせて同じ順番で支度できるか試そう。',
  {festival:'広場の板だけを使う',joined:'広場の板と門の板を合わせる'},
  action=>order(action)?textResult(action):'灯り板と記録板がどちらも先を求め、支度を始められない',
  {'順を決めて支度を始められる':s=>s.action==='festival','順が決まらず支度を始められない':s=>s.action==='joined'});

const devices={lamp:3,tower:5,unfinished:null};
const deviceNames={lamp:'手提げ灯',tower:'見張り灯',unfinished:'鈴だけの道具'};
const deviceControls={lamp:'手提げ灯を試す',tower:'見張り灯を試す',unfinished:'鈴だけの道具を試す'};
const rating=brightness=>brightness===null?null:brightness+1;
const assembly={
  prompt:'夜回りの道具は、頼まれたら灯りをともせることが条件です。手提げ灯、見張り灯、鈴だけの道具の三つを動かし、仕上がった道具を確かめよう。',
  controls:deviceControls,start:()=>({device:null}),
  send:(s,device)=>({device,note:devices[device]===null?'鈴はあるが灯りがともらず、仕上げを止めた。':'灯りをともした。'}),
  read:s=>s.device?[[deviceNames[s.device],devices[s.device]===null?'灯りがなく仕上げられない':'灯りの強さ '+devices[s.device]]]:[],
  checks:{'手提げ灯がともる':s=>s.device==='lamp','見張り灯がともる':s=>s.device==='tower','鈴だけでは灯せない':s=>s.device==='unfinished'},
};
const chime={
  prompt:'路地では手提げ灯に付けた鈴で見回りを知らせ、見張り灯は静かに使います。鈴の板を手提げ灯に付け、どちらも灯るか確かめよう。',
  controls:{mount:'手提げ灯に鈴の板を付ける・外す',lamp:'手提げ灯を使う',tower:'見張り灯を使う'},
  start:()=>({mounted:false,device:null}),
  send(s,a){return a==='mount'?{mounted:!s.mounted,device:null,note:'手提げ灯の鈴の仕掛けを付け替えた。'}:
    {...s,device:a,note:'灯りをともし、鈴が鳴るか聞いた。'};},
  read:s=>s.device?[[deviceNames[s.device],'灯りの強さ '+devices[s.device]+(s.device==='lamp'&&s.mounted?'、鈴が鳴る':'、鈴は鳴らない')]]:[],
  checks:{'手提げ灯はともって鈴が鳴る':s=>s.device==='lamp'&&s.mounted,'見張り灯はともし、鈴は鳴らさない':s=>s.device==='tower'},
};
const measure={
  prompt:'点灯係の帳面には、灯して測った強さに一つ足す決まりがあります。各道具に同じ決まりを使い、灯りのない道具も記録できるか試そう。',
  controls:deviceControls,start:()=>({device:null}),
  send:(s,device)=>({device,note:'灯して測れた強さを、係の決まりで帳面に書こうとした。'}),
  read:s=>s.device?[[deviceNames[s.device],rating(devices[s.device])??'灯りを測れず、決まりを使えない']]:[],
  checks:{'手提げ灯を点灯係の決まりで記録する':s=>s.device==='lamp','見張り灯にも同じ決まりを使う':s=>s.device==='tower',
    '灯りのない道具では記録できないと分かる':s=>s.device==='unfinished'},
};
const reports={light:()=>rating(devices.lamp),archive:()=>9};
const signatures={
  prompt:'手提げ灯には、点灯係と記録係がどちらも「具合」と書きました。係を呼ばずに札を出した場合と、係を一人ずつ指名した場合を比べよう。',
  controls:{bare:'「具合」の札だけを出す',light:'点灯係に「具合」を尋ねる',archive:'記録係に「具合」を尋ねる'},
  start:()=>({recipient:null}),
  send:(s,recipient)=>({recipient,note:recipient==='bare'?'二人が同時に名乗ったため、どちらに尋ねるか決められない。':'呼びかけた係だけが答えた。'}),
  read:s=>s.recipient?[['「具合」の返事',reports[s.recipient]?.()??'係が二人いて選べない']]:[],
  checks:{'係が分からないときは答えが出ない':s=>s.recipient==='bare','点灯係から強さの控えを受け取る':s=>s.recipient==='light',
    '記録係から記録の数を受け取る':s=>s.recipient==='archive'},
};

export const workshopToolPatterns={
  'workshop-inherited-tools':playEvents([build,override,precedence,clash]),
  'workshop-shared-promises':playEvents([assembly,chime,measure,signatures]),
};
