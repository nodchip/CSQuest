import {child} from './workshop-courier-environment.js';
import {compare} from './workshop-brief-signals.js';
import {playEvents,changingConditions,measurement} from './workshop-measurements.js';

const base=new Map([['color','琥珀色']]);
const keeperNote='帰ったら届け先を記す';
const shown=value=>value??'札がない';
const inheritance={
  prompt:'工房の受け付けには、灯りの色を指定する札と、係が自分で使う覚え書きがあります。色の札だけを渡した場合と、覚え書きも渡した場合を比べよう。',
  controls:{color:'色の札だけを配達員に渡す',both:'色の札と覚え書きを両方渡す'},
  start:()=>({mode:null,bundle:null}),
  send(s,mode){
    const bundle=child(base,mode==='both'?[['note',keeperNote]]:[]);
    return {mode,bundle,note:'配達員が工房から渡された札を開いた。'};
  },
  read:s=>[['工房の覚え書き',keeperNote],...(s.bundle?[['配達員の色の札',shown(s.bundle.get('color'))],
    ['配達員の覚え書き',shown(s.bundle.get('note'))]]:[])],
  checks:{'工房に覚え書きを残し、色の札だけを渡す':s=>s.mode==='color'&&!s.bundle.has('note'),
    '二枚とも渡した場合も確かめる':s=>s.mode==='both'&&s.bundle.has('note')},
};
const journeys={
  prompt:'第一便だけは青い灯りで出します。出発後、その便の色を緑に替え、次の便は工房に置いた札の色で出して比べてね。',
  controls:{blue:'第一便だけに青い札を渡して出す',green:'第一便に緑の札を持たせる',next:'第二便を工房の札の色で出す'},
  start:()=>({first:null,second:null}),
  send(s,a){
    if(a==='blue')return {...s,first:child(base,[['color','青']]),note:'第一便にだけ、工房とは違う色を指定した。'};
    if(a==='next')return {...s,second:child(base,[]),note:'第二便には、工房の札を写して渡した。'};
    if(!s.first)return {...s,note:'青い札で第一便を出してから、その札だけを書き替えよう。'};
    const first=child(s.first,[['color','緑']]);
    return {...s,first,note:'第一便が持っている札だけを書き替えた。'};
  },
  read:s=>[['工房の色の札',base.get('color')],['第一便の色の札',s.first?.get('color')??'まだ出ていない'],
    ['第二便の色の札',s.second?.get('color')??'まだ出ていない']],
  checks:{'第一便の色だけを青にする':s=>s.first?.get('color')==='青',
    '第一便だけの札を書き替える':s=>s.first?.get('color')==='緑',
    '工房の色を変えずに第二便へ渡す':s=>s.second?.get('color')===base.get('color')},
};
const defaults={
  prompt:'色が書いていない札を渡す場合と、札を一枚も渡さない場合を試します。札がないときだけ琥珀色を使う決まりと、白紙のときも琥珀色にする決まりを比べよう。',
  controls:{blank:'白紙の色の札を渡す',absent:'色の札を渡さない',missing:'札がないときだけ琥珀色を使う',
    either:'白紙か札がないときに琥珀色を使う',test:'配達員に色を確かめてもらう'},
  start:()=>({blank:true,policy:'missing',outcome:null}),
  send(s,a){
    if(a==='blank'||a==='absent')return {...s,blank:a==='blank',outcome:null,note:'配達員に渡す札を替えた。'};
    if(a!=='test')return {...s,policy:a,outcome:null,note:'予備の色を使う決まりを替えた。'};
    const bundle=child(new Map(),s.blank?[['color','']]:[]);
    const fallback=!bundle.has('color')||(s.policy==='either'&&!bundle.get('color'));
    return {...s,outcome:fallback?'琥珀色':'色の指定が空欄',note:'受け取った札と、予備の色を使う決まりを確かめた。'};
  },
  read:s=>[['渡したもの',s.blank?'白紙の札':'札は渡していない'],['予備の色',s.policy==='either'?'白紙でも札がなくても使う':'札がないときだけ使う'],
    ...(s.outcome?[['配達員が読んだ指定',s.outcome]]:[])],
  checks:{'白紙なら、札がない場合だけ使う決まりは適用しない':s=>s.blank&&s.policy==='missing'&&s.outcome==='色の指定が空欄',
    '札がなければ琥珀色を使う':s=>!s.blank&&s.policy==='missing'&&s.outcome==='琥珀色',
    '白紙でも琥珀色を使う決まりを試す':s=>s.blank&&s.policy==='either'&&s.outcome==='琥珀色'},
};

const duration={short:[true,false],long:[true,true]};
const list=changes=>changes.map(({time,level})=>time+'刻目に'+(level?'点灯':'消灯')).join('、')||'なし';
const poll=measurement('見回りは出発前と二刻目。灯りが途中だけともるときと、二刻目までともるときで、見回りの控えと鐘で届く知らせを比べよう。',
  [['light','灯りのともし方',{short:'途中だけともす',long:'二刻目までともす'}]],
  ({light})=>{
    const result=compare(duration[light]);
    return [['見回りの控え',result.polled.map(level=>level?'点灯':'消灯').join(' → ')],['鐘が知らせた変化',list(result.received)]];
  },[{light:'short'},{light:'long'}]);

const sites={board:'掲示板',map:'手持ちの地図',cart:'荷車の番人',desk:'案内所'};
const signals={clasp:'掲示板の留め具を押す',unfold:'地図のひもを引く',obstacle:'荷車の前に荷物を置く',request:'案内の頼みを届ける'};
const effects={board:'掲示板が開いた',map:'地図が開いた',cart:'荷車が止まった',desk:'案内の返事が届いた'};
const expected={clasp:'board',unfold:'map',obstacle:'cart',request:'desk'};
const connect=measurement('知らせを受け取った道具だけが動きます。送り先と合図を一つずつ選んで試し、掲示板、地図、荷車、案内所がそれぞれ必要なときに動くようにしよう。',
  [['site','合図の送り先',sites],['signal','試す合図',signals]],
  ({site,signal})=>[['合図を受けた結果',expected[signal]===site?effects[site]:'この道具はその合図を待っていない']],
  [{site:'map',signal:'clasp'},...Object.entries(expected).map(([signal,site])=>({site,signal}))]);

const history=measurement('灯りを短くともします。あとから来た係が点灯を知るにはどうすればよいかな。鐘を聞き始める時点を替え、帳面を残した場合も比べよう。',
  [['when','鐘を聞き始める時点',{early:'灯りがともる前',late:'灯りがともったあと'}],
    ['record','灯りの帳面',{off:'残さない',on:'変化を記す'}]],
  ({when,record})=>{
    const result=compare(duration.short,{begin:when==='early'?0:1,record:record==='on'});
    return [['聞き始めてから届いた知らせ',list(result.received)],['あとから見られる帳面',list(result.log)]];
  },[{when:'early',record:'off'},{when:'late',record:'off'},{when:'late',record:'on'}]);

export const workshopCouriersAndSignals={
  'workshop-courier-environment':playEvents([inheritance,journeys,defaults]),
  'workshop-brief-signals':changingConditions([poll,connect,history]),
};
