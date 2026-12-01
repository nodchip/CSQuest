import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const done={pass:'できた',fail:'できない',pending:'まだ試せない'};
const ink=[193,145,90],ground=[40,50,62],good=[123,185,139],blocked=[217,108,90];
const profile=['visitor','試す人の希望',{
  seated:'座ったままで手が届く所から操作する',
  standing:'立って操作する',
  switch:'握り続けず、手元の押し板で操作する',
}];
const controls=['controls','動かし方',{grip:'高い握りを握り続ける',lowGrip:'手元の握りを握り続ける',buttons:'低い台のボタンを押す',switch:'手元の押し板をつなぐ'}];
const profiles={seated:{reach:90,hold:true},standing:{reach:145,hold:true},switch:{reach:75,hold:false}};
const arrangements={grip:{height:130,hold:true},lowGrip:{height:65,hold:true},buttons:{height:82,hold:false},switch:{height:65,hold:false}};
function tryBridge({visitor,controls,stop}){
  const visitorNeeds=profiles[visitor],panel=arrangements[controls];
  const select=visitorNeeds.reach>=panel.height;
  const move=select&&(!panel.hold||visitorNeeds.hold);
  const stopHeight=stop==='separate'?130:panel.height;
  const halted=move&&stop!==undefined&&visitorNeeds.reach>=stopHeight;
  return {select,move,halted,angle:move?halted?45:90:0};
}
function bridgePicture(settings){
  const {angle,halted}=tryBridge(settings);
  const columns=13;
  const pixels=Array.from({length:columns*10},(_,i)=>{
    const x=i%columns-3,y=Math.floor(i/columns)-7,theta=angle*Math.PI/180;
    const along=x*Math.cos(theta)-y*Math.sin(theta),gap=x*Math.sin(theta)+y*Math.cos(theta);
    return along>=0&&along<=7&&Math.abs(gap)<.8?halted?good:ink:ground;
  });
  return colorGrid(pixels,columns,'試した後の橋は'+angle+'度。'+(halted?'途中で止められました。':''),12);
}
function mark(success,allowed=true){
  return allowed?success?done.pass:done.fail:done.pending;
}
const bridge=changingConditions([
  measurement('三人に、橋を選んで動かしてもらいます。届く高さと、無理なく続けられる動作は人によって違います。握りを手元まで下げた場合、押し板に替えた場合も試してみましょう。',
    [profile,controls],settings=>{
      const {select,move}=tryBridge(settings);
      return [['橋を選ぶ',mark(select)],['選んだ橋を動かす',mark(move,select)]];
    },[{visitor:'seated',controls:'grip'},{visitor:'seated',controls:'buttons'},
      {visitor:'switch',controls:'lowGrip'},{visitor:'switch',controls:'switch'},{visitor:'standing',controls:'grip'}],
    settings=>bridgePicture(settings)),
  measurement('今度は橋を45度で止めます。低い台で橋を動かせても、止める合図だけ高い所にあるとどうなるでしょう。動かした所から止められるようにして、座った人と手元の押し板を使う人で試します。',
    [profile,controls,['stop','止める場所',{separate:'高い所にある別の押し板',same:'橋を動かしたのと同じ場所'}]],settings=>{
      const {select,move,halted,angle}=tryBridge(settings);
      const hurdle=!select?'橋を選ぶ所に手が届かない':!move?'握りを保てない':!halted?'止める所に手が届かない':'自分で最後までできた';
      return [['選ぶ → 動かす → 止める',[mark(select),mark(move,select),mark(halted,move)].join(' → ')],
        ['試した後の橋',angle+'度'],['記録',hurdle]];
    },[{visitor:'seated',controls:'buttons',stop:'separate'},{visitor:'seated',controls:'buttons',stop:'same'},
      {visitor:'switch',controls:'switch',stop:'same'}],bridgePicture),
]);

const cues=[
  {word:'次へ進めます',channel:'see',at:0},
  {word:'右の案内が始まります',channel:'hear',at:1},
  {word:'右の台で橋を選んでください',channel:'hear',at:2},
];
const senses=['visitor','試す人が受け取るもの',{standard:'光と音',quiet:'目で読む案内',reader:'読み上げる案内'}];
const presentations=['sign','案内の出し方',{original:'光、鐘、声だけ',late:'文字と読み上げを最後にまとめる',timely:'その場で文字と読み上げを出す'}];
function followExhibit({visitor,sign,focus}){
  const seen=cues.map(cue=>{
    const receives=visitor==='standard'||(visitor==='quiet'&&cue.channel==='see');
    return receives||sign==='timely'?cue.at:sign==='late'?4:null;
  });
  const onTime=seen.map((time,i)=>time!==null&&time<=cues[i].at);
  const ready=onTime.every(Boolean)&&focus!=='reset';
  return {seen,onTime,ready};
}
function signalTimeline(settings){
  const {seen,onTime}=followExhibit(settings);
  const cells=seen.flatMap((time,i)=>Array.from({length:5},(_,beat)=>{
    if(time===beat)return onTime[i]?good:blocked;
    return beat===cues[i].at?ink:ground;
  }));
  return colorGrid(cells,5,'上から次へ進む合図、右の鐘、係の説明。緑は間に合った合図。赤はあとから届いた合図。',25);
}
const signals=changingConditions([
  measurement('展示は、次へ行けることを光で、右の案内が始まることを鐘で、次の操作を係の声で伝えています。違う方法で案内を受け取る二人に、いつどの知らせが届くか見てみましょう。',
    [senses,presentations],settings=>{
      const {seen,onTime}=followExhibit(settings);
      return cues.map(({word},i)=>[word,seen[i]===null?'届かない':onTime[i]?'間に合う':'案内のあとに届く']);
    },[{visitor:'quiet',sign:'original'},{visitor:'quiet',sign:'late'},{visitor:'quiet',sign:'timely'},
      {visitor:'reader',sign:'original'},{visitor:'reader',sign:'timely'}],signalTimeline),
  measurement('次に、案内を受け取った人が右の台まで進めるかを試します。案内が変わるたびに読む位置を入口へ戻す場合と、今の位置を保って右の台に進める場合を比べます。',
    [senses,presentations,['focus','案内が変わるとき',{reset:'読む位置を入口に戻す',keep:'その場から次へ進めるようにする'}]],settings=>{
      const {onTime,ready}=followExhibit(settings);
      return [['その場で届いた知らせ',onTime.filter(Boolean).length+' / 3件'],
        ['案内を受けたあと',!onTime.every(Boolean)?'必要な知らせを待つ':ready?'右の台で橋を選べる':'入口へ戻される']];
    },[{visitor:'reader',sign:'timely',focus:'reset'},{visitor:'reader',sign:'timely',focus:'keep'},
      {visitor:'quiet',sign:'late',focus:'keep'},{visitor:'quiet',sign:'timely',focus:'keep'}]),
]);

const roomMap=[
  '#################',
  '#...b....#......#',
  '#........#...p..#',
  'e...............e',
  '#...p...........#',
  '#........#......#',
  '#################',
];
const mapColors={'#':ink,'.':ground,'e':good,'b':[130,170,232],'p':blocked};
const drawings=['drawing','配る絵',{full:'測った部屋をそのまま描く',plan:'入口、通路、通れる幅だけ描く'}];
function inspectMap({drawing,attachment}){
  const visible=roomMap.join('').split('').map(symbol=>drawing==='plan'&&'bp'.includes(symbol)?'.':symbol);
  const extras=attachment==='full'?['測ったときの絵','撮った場所と時刻']:[];
  return {visible,people:visible.filter(symbol=>symbol==='p').length,belongings:visible.filter(symbol=>symbol==='b').length,extras};
}
const notes={old:{place:'元の西の部屋',source:'先月の下書き'},new:{place:'今の東の部屋',source:'今朝の案内係の記録'}};
function reviewTag({tag,permit}){
  const current=notes[tag].place===notes.new.place;
  return [['控えが示す場所',notes[tag].place],['誰がいつ書いたか',notes[tag].source],
    ['今の案内と一致',current?'する':'しない'],['扉を開けてよいか',permit==='checked'?'入場札を確かめたので開ける':'入場札が未確認なので開けない']];
}
const privacy=changingConditions([
  measurement('工房への道案内を配ります。元の絵には人と私物も写っています。入口と通路だけにした絵と、元の絵を添えたままの控えを見比べ、配る人に何が渡るか確かめましょう。',
    [drawings,['attachment','絵と一緒に配る物',{full:'元の絵と撮った場所や時刻の控え',clean:'添え物を外す'}]],settings=>{
      const {people,belongings,extras}=inspectMap(settings);
      return [['絵に写った人',people+'人'],['絵に写った私物',belongings+'点'],['添え物の中身',extras.join('、')||'なし'],
        ['案内の入口と通路','確認できる']];
    },[{drawing:'full',attachment:'full'},{drawing:'plan',attachment:'full'},{drawing:'plan',attachment:'clean'}],settings=>{
      const {visible}=inspectMap(settings);
      return colorGrid(visible.map(symbol=>mapColors[symbol]),17,'緑は入口。赤は人、青は私物が絵に写った所。',12);
    }),
  measurement('展示の部屋が移りました。古い場所の控えと今朝の控えを読み比べましょう。その人が部屋に入れるかは、場所の控えと別に持っている入場札で確かめます。',
    [['tag','見る控え',{old:'先月の控え',new:'今朝の控え'}],['permit','入場札',{unknown:'まだ見ていない',checked:'印を照合した'}]],
    reviewTag,[{tag:'old',permit:'unknown'},{tag:'new',permit:'unknown'},{tag:'new',permit:'checked'}]),
]);

export const workshopExhibitAccessExperiments={
  'workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions':bridge,
  'workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms':signals,
  'workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags':privacy,
};
