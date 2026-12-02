import {Tool,Lamp} from './workshop-labeled-lamps.js';
import {attempts,composed,options,wireLantern} from './workshop-swappable-tools.js';
import {playEvents} from './workshop-measurements.js';

const tags={tool:'道具',lamp:'灯り'};
const stampLabels={'Tool stamp':'道具の印','Lamp stamp':'灯りの印'};
const lampOnBench=new Lamp(2);
const greeting=lamp=>lamp.display()==='Lamp'?'灯りの名乗り':'道具の名乗り';
const calls={
  adjust:{tool:()=> 'この札では明るさの調整を頼めない',lamp:lamp=>{lamp.adjust();return '明るさを調整できた';}},
  display:{tool:greeting,lamp:greeting},
  stamp:{tool:lamp=>stampLabels[Tool.prototype.stamp.call(lamp)],lamp:lamp=>stampLabels[lamp.stamp()]},
};
function askForWork(prompt,work,checks){
  return {prompt,controls:{tool:'「道具」の札を使う',lamp:'中身を見て「灯り」の札に替える',
    ...(work==='adjust'?{adjust:'明るさの調整を頼む'}:{display:'名乗りを聞く',stamp:'印を押してもらう'})},
    start:()=>({tag:'tool',result:null,work:null}),
    send(s,a){
      if(a in tags)return {tag:a,result:null,work:null,note:'同じ灯りに、「'+tags[a]+'」の札を付けた。'};
      const result=calls[a][s.tag](lampOnBench);
      return {...s,work:a,result,note:result};
    },
    read:s=>[['札に書いた名前',tags[s.tag]],['灯りからの返事',s.result??'まだ頼んでいない']],checks};
}
const access=askForWork('包みの中に灯りが入っていますが、札には「道具」とだけ書いてあります。その札で調整を頼み、中身を確かめて「灯り」の札に替えたときと比べよう。','adjust',
  {'「道具」の札で調整を頼む':s=>s.work==='adjust'&&s.tag==='tool','「灯り」の札で調整を頼む':s=>s.work==='adjust'&&s.tag==='lamp'});
const dispatch=askForWork('「道具」の札のままで、名乗りを聞いて印も受け取ろう。それから札を「灯り」に替え、どの印が返ってくるか確かめてね。','dispatch',
  {'「道具」の札で名乗りを聞く':s=>s.work==='display'&&s.tag==='tool',
    '「道具」の札で印を受け取る':s=>s.work==='stamp'&&s.tag==='tool',
    '「灯り」の札で印を受け取る':s=>s.work==='stamp'&&s.tag==='lamp'});

function countLamps(level){
  Tool.count=0;
  const a=new Lamp(2),b=new Lamp(4);
  a.level=level;
  return {a:a.level,b:b.level,count:Tool.count};
}
const storage={
  prompt:'西の灯りの明るさは2、東は4。西だけを一段明るくします。あわせて、作った台数をどこで読めるか、灯りの札と工房の帳面の両方を見よう。',
  controls:{raise:'西の灯りを一段明るくする',lower:'西の灯りの明るさを2に戻す',
    tag:'灯りの札で台数を調べる',ledger:'工房の帳面で台数を調べる'},
  start:()=>({level:2,action:null,values:countLamps(2)}),
  send(s,action){
    const level=action==='raise'?Math.min(3,s.level+1):action==='lower'?2:s.level;
    const note=action==='tag'?'灯りの札には、その灯りの明るさだけが書かれている。':
      action==='ledger'?'工房の帳面には作った台数が書かれている。':'西の灯りだけを調整した。';
    return {level,action,values:countLamps(level),note};
  },
  read:s=>[['西の明るさ',s.values.a],['東の明るさ',s.values.b],['作った台数',s.action==='ledger'?s.values.count:
    s.action==='tag'?'札に台数の欄はない':'まだ調べていない']],
  checks:{'西の灯りだけの明るさを3にする':s=>s.values.a===3&&s.values.b===4,
    '灯りの札で台数を調べる':s=>s.action==='tag','工房の帳面で台数を調べる':s=>s.action==='ledger'&&s.values.count===2},
};

const combinations={
  prompt:'灯りに青い覆いと帳面を付けるか、一つずつ決めてね。つなぎ方が違う二台に同じ仕掛けを付け、三回ずつともして比べよう。仕掛けを付けない場合も含めて、四通りを試します。',
  controls:{tint:'青い覆いを付ける・外す',log:'帳面を付ける・外す',test:'二台とも三回ずつともす'},
  start:()=>({tint:false,log:false,outcomes:null}),
  send(s,a){
    if(a!=='test')return {...s,[a]:!s[a],outcomes:null,note:'付ける仕掛けを変えた。'};
    const [,,,Pattern,tint,log]=options.find(([, , , ,color,recording])=>Boolean(color)===s.tint&&recording===s.log);
    return {...s,outcomes:[attempts(new Pattern()),attempts(composed(tint,log))],note:'二台の灯りを三回ずつともした。'};
  },
  read:s=>[['青い覆い',s.tint?'あり':'なし'],['帳面',s.log?'あり':'なし'],
    ...(s.outcomes?.flatMap(([flames,log],i)=>[[i===0?'型紙から作った灯り':'部品をつないだ灯り',flames],['帳面に残った灯り',log]])??[])],
  checks:Object.fromEntries(options.map(([shade,writing,,,color,log])=>['覆い '+shade+'、帳面 '+writing,s=>
    s.outcomes!==null&&s.tint===Boolean(color)&&s.log===log&&s.outcomes[0].every((value,index)=>value===s.outcomes[1][index])])),
};

const wiring={
  prompt:'青い覆いを通す前に帳面を付けた場合と、通してから帳面を付けた場合で、最後の灯りの色と帳面に残る色はどう違うかな。二通りの順でともして比べよう。',
  controls:{after:'青い覆いのあとに帳面をつなぐ',before:'青い覆いの前に帳面をつなぐ',test:'今の順番で灯りをともす'},
  start:()=>({colorFirst:true,results:null}),
  send(s,a){
    if(a!=='test')return {colorFirst:a==='after',results:null,note:'帳面をつなぐ位置を変えた。'};
    return {...s,results:wireLantern(s.colorFirst),note:'いまのつなぎ方で灯りをともした。'};
  },
  read:s=>[['順番',s.colorFirst?'点灯 → 覆い → 帳面':'点灯 → 帳面 → 覆い'],
    ...(s.results?[['受け取った灯り',s.results[0]],['帳面に残った灯り',s.results[1]]]:[])],
  checks:{'覆いの前で記録する':s=>s.results!==null&&!s.colorFirst,'覆いのあとで記録する':s=>s.results!==null&&s.colorFirst},
};

function lightWithShades(shades){
  const lamp=composed('青い',true);
  const flames=shades.map(shade=>{lamp.changeShade(shade);return lamp.take()??'油切れ';});
  return {flames,log:lamp.log};
}
const keepLamp={
  prompt:'青い覆いで一回ともしてから赤い覆いに替えます。油と帳面を替えずに、もう二回試してね。',
  controls:{blue:'青い覆いに替える',red:'赤い覆いに替える',light:'今の覆いで灯りをともす',fresh:'油を入れ直し、帳面を白紙に戻す'},
  start:()=>({shade:'青い',used:[]}),
  send(s,a){
    if(a==='fresh')return {...keepLamp.start(),note:'油を入れ直し、帳面を白紙に戻した。'};
    if(a!=='light')return {...s,shade:a==='blue'?'青い':'赤い',note:'覆いだけを替え、油と帳面はそのままにした。'};
    return {...s,used:[...s.used,s.shade].slice(0,3),note:'同じ灯りをもう一度ともそうとした。'};
  },
  read(s){
    const {flames,log}=lightWithShades(s.used);
    return [['今の覆い',s.shade+'覆い'],['ともした結果',flames.join(' → ')||'まだともしていない'],
      ['帳面に残った灯り',log.join('、')||'まだ記録していない']];
  },
  checks:{'青い覆いで一回ともしてから赤い覆いに替える':s=>s.used[0]==='青い'&&s.shade==='赤い',
    '赤い灯りをともし、次に油切れになる':s=>lightWithShades(s.used).flames.join(' → ')==='青い灯火 → 赤い灯火 → 油切れ'},
};

const designs={
  pattern:{plans:['赤い灯り用の型紙','赤い灯りと帳面を組み合わせた型紙'],details:'帳面を使う場面ごとの型紙を作る。'},
  parts:{plans:['赤い覆い'],details:'同じ帳面を使える。帳面を付ける順番は決めておく。'},
};
const addRed={
  prompt:'工房から、赤い灯りも用意してほしいと頼まれました。帳面を付けるときと付けないときに備えて、型紙を増やす案と、部品を付け替える案で新しく作るものを調べよう。',
  controls:{pattern:'型紙で仕立てる台に赤を加える',parts:'部品をつなぐ台に赤を加える'},
  start:()=>({design:null}),
  send:(s,design)=>({design,note:designs[design].details}),
  read:s=>s.design?[['新しく用意するもの',designs[s.design].plans.join('、')],['追加する数',designs[s.design].plans.length]]:[],
  checks:{'型紙を追加する箇所を調べる':s=>s.design==='pattern','交換用の部品を調べる':s=>s.design==='parts'},
};

export const workshopLanternAssembly={
  'workshop-labeled-lamps':playEvents([access,dispatch,storage]),
  'workshop-swappable-tools':playEvents([combinations,wiring,keepLamp,addRed]),
};
