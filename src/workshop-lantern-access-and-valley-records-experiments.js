import {playEvents} from './workshop-measurements.js';
import {valleyEnergyBalance} from './workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations.js';

const signals={
  prompt:'左か右の扉が先に閉じます。鐘の音を使えず、灯りの色も見分けられない場面を試そう。合図に扉の名前を添えたら、閉じるほうとは反対の扉へ向かいます。',
  controls:{left:'左の扉から合図を出す',right:'右の扉から合図を出す',mute:'鐘を止めて色を隠す',
    label:'合図と同時に扉の名を札に出す',goLeft:'左の扉へ向かう',goRight:'右の扉へ向かう'},
  start:()=>({mode:'all',door:null,passed:false,note:''}),
  send(state,action){
    if(action==='mute'||action==='label')return {...state,mode:action==='mute'?'none':'text',passed:false,note:'旅人に届く合図を変えた。'};
    if(action==='left'||action==='right')return {...state,door:action,passed:false,note:'扉が閉じる合図を出した。'};
    if(!state.door)return {...state,note:'先に合図を出そう。'};
    if(state.mode==='none')return {...state,passed:false,note:'どちらが閉じるか分からず、旅人は待った。'};
    const passed=action!==(state.door==='left'?'goLeft':'goRight');
    return {...state,passed,note:passed?'閉じないほうの扉を通れた。':'選んだ扉が先に閉じた。'};
  },
  read({door,mode,note}){
    const name=door==='left'?'左':'右';
    const cue=!door?'まだ出ていない':mode==='none'?'方向が分かる合図がない':
      mode==='text'?'警告：'+name+'の扉が閉じます。':name+'の扉から鐘が鳴る。';
    return [['旅人が受け取る合図',cue],['試した結果',note]];
  },
  checks:{
    '鐘と色を使わないと、元の合図では方向が分からないことを記す':s=>s.mode==='none'&&s.note.includes('旅人は待った'),
    '左の扉の警告を文字で受け取り、右を通れたところを記す':s=>s.mode==='text'&&s.door==='left'&&s.passed,
    '右の扉の警告を文字で受け取り、左を通れたところを記す':s=>s.mode==='text'&&s.door==='right'&&s.passed,
  },
};

const controlsTest={
  prompt:'扉の先にある灯りを点けます。試し台では一拍に三回引く方法と、一度引けば点く取っ手を選べます。一拍に一回しか引けない人と、三回引ける人で、同じ灯りが点くか試そう。',
  controls:{slow:'一拍に一回引ける人で試す',fast:'一拍に三回引ける人で試す',
    repeat:'一拍に三回引く取っ手を付ける',once:'一度で点く取っ手を付ける',tryPull:'取っ手を引いてみる'},
  start:()=>({pulls:1,need:3,lamp:null,note:''}),
  send(state,action){
    if(action==='tryPull'){
      const lamp=state.pulls>=state.need;
      return {...state,lamp,note:lamp?'灯りを点けられた。':'力は伝わったが、次の拍になり灯りが点かなかった。'};
    }
    if(action==='slow'||action==='fast')return {...state,pulls:action==='slow'?1:3,lamp:null,note:'引く人を交代した。'};
    return {...state,need:action==='once'?1:3,lamp:null,note:'取っ手を付け替えた。'};
  },
  read:({pulls,need,lamp,note})=>[['一拍で引ける回数',pulls+'回'],['点灯に必要な回数',need+'回'],
    ['灯り',lamp===null?'まだ引いていない':lamp?'点いた':'消えたまま'],['試した結果',note]],
  checks:{
    '一拍に一回の人が元の取っ手で点けられないことを記す':s=>s.pulls===1&&s.need===3&&s.lamp===false,
    '一拍に三回の人が元の取っ手で点けられたことを記す':s=>s.pulls===3&&s.need===3&&s.lamp===true,
    '一拍に一回の人も新しい取っ手で点けられたことを記す':s=>s.pulls===1&&s.need===1&&s.lamp===true,
  },
};

const records={
  valley:{older:[10,11,9,10,11,9,10,10],recent:[12,13,12,9,14,12,13,11]},
  ridge:{older:[8,9,7,8,9,7,8,8],recent:[10,11,7,11,10,11,10,10]},
};
const mean=series=>(series.reduce((sum,value)=>sum+value,0)/series.length).toFixed(1);
const averageReading=record=>[['前の八年の平均',mean(record.older)+'度'],['最近八年の平均',mean(record.recent)+'度']];
const archive={
  prompt:'谷の木札に、一年ごとの気温が残っています。最近の寒い年を一枚取り出し、その前の年と比べます。次に、前の八年と最近八年をそれぞれ束ね、平均を見比べよう。',
  controls:{short:'谷の寒かった年とその前年を見る',long:'谷の八年ずつの束を比べる',ridge:'隣の峠の八年ずつの束を比べる'},
  start:()=>({reading:null}),
  send:(state,reading)=>({...state,reading,note:'記録の見方を替えた。'}),
  read({reading}){
    if(reading==='short')return [['寒かった年の前年',records.valley.recent[2]+'度'],['寒かった年',records.valley.recent[3]+'度']];
    if(reading==='long'||reading==='ridge')return averageReading(records[reading==='long'?'valley':'ridge']);
    return [['気温の札','まだ読んでいない']];
  },
  checks:{
    '谷で寒い年と前年の違いを記す':s=>s.reading==='short',
    '谷の長い記録を比べて記す':s=>s.reading==='long',
    '峠の長い記録も比べて記す':s=>s.reading==='ridge',
  },
};

const balance={
  prompt:'同じ温度の谷の模型に、同じ強さの光を当てます。熱が外へ逃げにくくなった瞬間にどうなるか予想し、模型で確認しよう。そのあと、峠の札にある寒い年について、どんな説明を残せるか考えよう。',
  controls:{equal:'入る熱と出る熱は同じだと予想する',retained:'入る熱のほうが多いと予想する',
    base:'いつもの空気で測る',changed:'熱が逃げにくい空気に替えて測る',
    oneYear:'寒い年が一度あれば長い暖まりは止まったと記す',both:'寒い年があっても長い平均は高くなりうると記す'},
  start:()=>({guess:null,reading:null,explained:false,note:''}),
  send(state,action){
    if(action==='retained'||action==='equal')return {...state,guess:action,reading:null,explained:false,note:'測る前の予想を控えた。'};
    if(action==='base'||action==='changed'){
      const reading=valleyEnergyBalance(action==='changed');
      const actual=reading.difference>0?'retained':'equal';
      const note=state.guess===null?'予想を控えてもう一度測ろう。':actual===state.guess?'熱の差は予想どおりだった。':'予想と測った熱の差が違った。';
      return {...state,reading,explained:false,note};
    }
    if(state.reading?.difference<=0||!state.reading)return {...state,note:'熱が逃げにくい空気で測ってから記そう。'};
    const explained=action==='both';
    return {...state,explained,note:explained?'峠の平均は上がり、途中に寒い年もあることを同じ札に記した。':'寒い年の札だけでは、峠の二つの平均の違いを説明できない。'};
  },
  read({reading,note}){
    const result=reading?[[ '入る熱と出る熱',reading.incoming+'・'+reading.outgoing+'目盛り'],['入る熱から出る熱を引いた差',reading.difference+'目盛り']]:[['模型','まだ測っていない']];
    return [...result,...averageReading(records.ridge),['峠の最近八年で最も寒い年',Math.min(...records.ridge.recent)+'度'],['したこと',note]];
  },
  checks:{
    'いつもの空気で差がないことを記す':s=>s.reading?.difference===0&&s.guess==='equal',
    '熱が逃げにくい空気で、予想のあと測った差を記す':s=>s.reading?.difference>0&&s.guess==='retained',
    '寒い年と平均の変化を一緒に説明して記す':s=>s.explained,
  },
};

export const workshopLanternAccessAndValleyRecordsExperiments={
  'workshop-give-a-lantern-game-visual-auditory-and-input-alternatives':playEvents([signals,controlsTest]),
  'workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations':playEvents([archive,balance]),
};
