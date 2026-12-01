import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {lanternChoices, playLanternTurn, playLanternTurnWithLimit, startingLanternGame} from './workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser.js';

const dark=[39,52,65], gold=[249,201,95], red=[205,103,90];
const strip=(colors,caption) => colorGrid(colors,colors.length,caption,20);
const display={playing:'途中',complete:'両方の灯りが点いた',expired:'時間切れ'};
const lit = value => value?'点灯':'消灯';
const gamePicture = ({east,west}) => strip([east?gold:dark,west?gold:dark],'左が東、右が西の灯り。');
const gameReadings = ({turns,east,west,result}) =>
  [['使った手',turns],['東の灯り',lit(east)],['西の灯り',lit(west)],['遊びの結果',display[result]]];

function runLantern(choices) {
  return choices.reduce(playLanternTurn,startingLanternGame);
}
const play = {
  prompts:[
    '東と西の灯りを三手以内に点けます。同じ灯りを選ぶか、待つだけでも一手を使います。二つとも点く場合と、時間切れになる場合を試しましょう。',
    '東の灯りだけを点けて途中の記録を取ります。いったん最初に戻し、記録から再開して西も点けましょう。',
  ],
  controls:stage=>({...lanternChoices,restart:'最初から試す',
    ...(stage===1?{save:'途中の記録を取る',restore:'記録から再開する'}:{})}),
  start:()=>({game:startingLanternGame,seen:[],save:null,restored:false,resumedAfterReset:false}),
  apply(state,action) {
    if(action==='restart')return [{...state,game:startingLanternGame,restored:false},'両方の灯りを消して最初に戻りました。'];
    if(action==='save'){
      if(state.game.result!=='playing'||!state.game.turns)return [state,'一手使ってから途中の記録を取りましょう。'];
      return [{...state,save:{...state.game},restored:false},'途中の記録を取りました。'];
    }
    if(action==='restore'){
      if(!state.save)return [state,'途中の記録がありません。'];
      return [{...state,game:{...state.save},restored:true,resumedAfterReset:state.game.turns===0},
        '記録から再開しました。使った手 '+state.save.turns+'。東の灯り '+lit(state.save.east)+'。'];
    }
    if(state.game.result!=='playing')return [state,'この回は終わりました。最初から試せます。'];
    const game=playLanternTurn(state.game,action);
    const completedAfterRestore=state.restored&&state.resumedAfterReset&&state.save?.east&&!state.save.west&&game.result==='complete';
    const seen=[...state.seen,game.result,...(completedAfterRestore?['continued']:[])];
    return [{...state,game,seen},gameReadings(game).map(([name,value])=>name+' '+value).join('、')+'。'];
  },
  view:state=>gameReadings(state.game),
  picture:(stage,state)=>gamePicture(state.game),
  pending:(stage,{seen})=>stage===0
    ? [['complete','三手以内に両方点ける'],['expired','時間切れまで試す']].filter(([key])=>!seen.includes(key)).map(([,label])=>label)
    : seen.includes('continued')?[]:['東だけ点けて記録し、最初に戻ってから記録を開き、西も点ける'],
  complete:(stage,{seen})=>stage===0?seen.includes('complete')&&seen.includes('expired'):seen.includes('continued'),
};

const attempts={planned:['east','west'],explore:['east','wait','east','west']};
function observe({visitor,limit}) {
  let game=startingLanternGame;
  const moves=[];
  for (const choice of attempts[visitor]) {
    if (game.result!=='playing')break;
    game=playLanternTurnWithLimit(game,choice,Number(limit));
    moves.push(choice);
  }
  return {game,moves};
}
const visitor=['visitor','見本を試す旅人',{planned:'順番を先に決めた旅人',explore:'一手ずつ様子を見る旅人'}];
const limit=['limit','使える手',{'3':'三手','4':'四手'}];
const quoted = {
  planned:{'3':'先に順を決めたら、思ったとおりにできた。','4':'手が余ったので、もう少し工夫できるとよかった。'},
  explore:{'3':'一度待ってみたら、残りが足りなくなって焦った。','4':'待ってみても間に合ったので、安心して選べた。'},
};
const choicesShort={east:'東',west:'西',wait:'待つ'};
const outcomes = settings=>{
  const {game,moves}=observe(settings);
  return [['旅人が選んだ順',moves.map(move=>choicesShort[move]).join(' → ')],['使った手',game.turns],['遊びの結果',display[game.result]]];
};
const behavior = changingConditions([
  measurement('三手の灯り遊びを二人の旅人に見せます。二人が実際に選んだ順と、最後に東と西が点いたかを比べましょう。',
    [visitor],({visitor})=>outcomes({visitor,limit:3}),[{visitor:'planned'},{visitor:'explore'}],
    ({visitor})=>gamePicture(observe({visitor,limit:3}).game)),
  measurement('今度は使える手を増やします。二人が選んだ手と、遊んだあとに話してくれたことを見比べましょう。',
    [visitor,limit],settings=>[...outcomes(settings),['旅人の感想',quoted[settings.visitor][settings.limit]]],
    [{visitor:'planned',limit:3},{visitor:'explore',limit:3},{visitor:'planned',limit:4},{visitor:'explore',limit:4}],
    settings=>gamePicture(observe(settings).game)),
]);

const devices={pocket:{labels:['東印','西印'],columns:6},desk:{labels:['東の鍵','西の鍵'],columns:12}};
function port({device,mapping}) {
  const {labels}=devices[device];
  const [east,west]=device==='pocket'&&mapping==='old'?['east','east']:['east','west'];
  return {sequence:labels.join(' → '),game:runLantern([east,west])};
}
function layout({device,language,layout}) {
  const {columns}=devices[device];
  const text=language==='long'?'西の灯りを点けて合図する':'西を点ける';
  const width=Array.from(text).length;
  const wrapped=layout==='wrap';
  return {text,columns,width,over:wrapped?0:Math.max(0,width-columns),lines:wrapped?Math.ceil(width/columns):1};
}
function migrate({reader,record}) {
  const saved=JSON.parse(record==='old'?'{"moves":["east"]}':'{"history":["east"]}');
  const history=saved.history ?? (reader==='both'?saved.moves:null);
  return history?runLantern(history):null;
}
const device=['device','届け先',{desk:'広間の板',pocket:'旅の小さな板'}];
const portable=changingConditions([
  measurement('広間の板では鍵を使い、旅の板では印を押します。同じ二手で両方点くよう、旅の板の印をつなぎ直しましょう。前の書き方で残した途中の記録も開いてみてください。',
    [device,['mapping','印のつなぎ方',{old:'移したまま',fixed:'東と西を別につなぐ'}],
     ['record','途中の記録',{current:'今の書き方',old:'前の書き方'}],
     ['reader','記録を読む仕掛け',{current:'今の書き方だけ読む',both:'前と今の両方を読む'}]],settings=>{
      const {sequence,game}=port(settings);
      const saved=migrate(settings);
      const resumed=saved ? playLanternTurn(saved,'west') : null;
      return [['使った道具',sequence],...gameReadings(game),['途中の記録',resumed ?
        '開いて西を点けた。'+resumed.turns+'手で両方の灯りが点いた' : '開けない。記録はそのまま残った']];
    },[{device:'desk'},{device:'pocket',mapping:'old'},{device:'pocket',mapping:'fixed',record:'old',reader:'current'},
      {device:'pocket',mapping:'fixed',record:'old',reader:'both'}],
    settings=>gamePicture(port(settings).game)),
  measurement('短い案内札を、もう一つの土地で使う長い言葉に替えます。旅の板で一行のままの場合と、二行に分けられる場合を試し、最後まで読めるか確かめましょう。',
    [device,['language','案内札の文',{short:'短い言葉',long:'長い言葉'}],
      ['layout','札の置き方',{single:'一行だけ',wrap:'行を分ける'}]],settings=>{
      const {text,over,lines}=layout(settings);
      return [['札に書く文',text],['見える行',lines],['端からはみ出す文字',over]];
    },[{device:'desk',language:'long',layout:'single'},{device:'pocket',language:'short',layout:'single'},
      {device:'pocket',language:'long',layout:'single'},{device:'pocket',language:'long',layout:'wrap'}],
    settings=>{
      const {columns,width,over,lines}=layout(settings);
      return colorGrid(Array.from({length:columns*lines+over},(_,i)=>i<width-over?gold:i<columns*lines?dark:red),columns,
        '行に収まる文字と、赤く示したはみ出す文字。',16);
    }),
]);

export const workshopLanternPlayExperiments = {
  'workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser':play,
  'workshop-connect-game-rules-emerging-play-and-the-experience-players-report':behavior,
  'workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform':portable,
};
