import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const desks={square:'人が並ぶ広場で名前を話す',plate:'札の受取番号を手元で選ぶ',room:'衝立の奥で係と話す'};
const willing=measurement('荷物を取りに来た人の名前が、並んでいる人にも聞こえます。窓口の頼み方を選んで、隣にいる人と帳面の係に何が届くか確かめよう。',
 [['desk','頼む窓口',desks],['firm','窓口の控え',{just:'受取番号と引き渡しの控えだけ',broad:'頼んだ時の声や手元の内容も残す'}]],({desk,firm})=>{
  const publicVoice=desk==='square';
  return [['周りの人が知ったこと',publicVoice?'声で話した名前が聞こえた':desk==='plate'?'後ろから手元の札の番号が見える':'衝立の向こうに名前は聞こえなかった'],
   ['係の控えに残ったこと',firm==='just'?'受取番号と引き渡したこと':desk==='plate'?'操作した札の控えも残った':'声で話したことも残った']];
 },[{desk:'square',firm:'broad'},{desk:'plate',firm:'just'},{desk:'room',firm:'just'},{desk:'room',firm:'broad'}]);

const reply=measurement('受取の頼みを伝えられても、誰に返事が届くかは別です。聞く、読む、選び直す方法を替えて、一人で手続きができるか試してみよう。',
 [['visitor','窓口に来た人',{cannot:'広場で声を出したくない人',listen:'自分で文字を読み上げて聞く人',mistake:'別の受取先が聞こえた人'}],
  ['plan','窓口の仕掛け',{shout:'答えは広場で読み上げる',private:'手元で選び、本人の道具で読むか聞く',undo:'手元の確認に、選び直す札も付ける'}]],({visitor,plan})=>{
  const knows=plan!=='shout';
  const able=knows&&(visitor!=='mistake'||plan==='undo');
  return [['本人が返事を得られたか',able?'自分に合う方法で確かめられた':!knows?'周りに返事が聞こえ、本人が選んだ手段では確かめられない':'聞き違えた受取先をその場で変えられない']];
 },[{visitor:'cannot',plan:'shout'},{visitor:'cannot',plan:'private'},{visitor:'listen',plan:'private'},
    {visitor:'mistake',plan:'private'},{visitor:'mistake',plan:'undo'}]);

const pathName={left:'左の門',right:'右の門'};
const controls=measurement('手で持つ案内板には、左と右の札があります。押した札、板の中の結び方、決まった門の三つを見ながら、押した向きが逆にならないか確かめよう。',
 [['press','押す札',{left:'左の札',right:'右の札',both:'両方を同時に押す'}],
  ['wire','板の中の結び方',{straight:'同じ向きの門につなぐ',cross:'反対の向きの門につなぐ'}]],({press,wire})=>{
  const next=wire==='straight'?press:press==='left'?'right':'left';
  return [['押すとどうなるか',press==='both'?'片方を選び直すまで門を選ばない':pathName[next]+'が選ばれた'],
   ['押した札と結果の向き',press==='both'?'一つには決まらない':press===next?'同じ':'反対']];
 },[{press:'left',wire:'straight'},{press:'right',wire:'straight'},{press:'right',wire:'cross'},{press:'both',wire:'straight'}]);

const touch=measurement('板は押すと一度震えて、選んだ結果を返します。震えが止まった時にも門と状態が分かるか、文字の返事も使って試そう。',
 [['board','旅人の案内板',{vibrate:'手に伝わる振動が使える板',quiet:'振動が止まっている板'}],
  ['feedback','板からの返事',{buzz:'振動だけで知らせる',both:'短い振動と、門の名前と状態を書く'}]],({board,feedback})=>{
  const text=feedback==='both';
  return [['受け取った合図',board==='vibrate'?'手に短い振動':text?'文字で左門・閉鎖中と分かった':'震えが届かなかった'],
   ['振動を使わずに門の状態が分かるか',text?'左門は閉鎖中と読めた':'どちらの門が使えるか読めない']];
 },[{board:'vibrate',feedback:'buzz'},{board:'quiet',feedback:'buzz'},{board:'quiet',feedback:'both'},{board:'vibrate',feedback:'both'}]);

const startNotice=()=>({draft:'西門',shown:'先の案内',read:null,last:''});
const editorActions={east:'東門の札を選ぶ',west:'西門の札を選ぶ',publish:'広場で札を知らせる',seen:'旅人に広場の札を読んでもらう',undo:'前の案内に戻す',deliver:'訂正の札を届ける'};
function sendNotice(state,action){
 if(action==='east'||action==='west'){
  const draft=action==='east'?'東門':'西門';
  return {...state,draft,last:action,note:'下書きに'+draft+'と書いた。'};
 }
 if(action==='publish')return {...state,shown:state.draft,last:action,note:state.draft+'の知らせを広場に出した。'};
 if(action==='seen')return {...state,read:state.shown,last:action,note:'旅人は「'+state.shown+'」の案内を読んだ。'};
 if(action==='undo')return {...state,shown:'先の案内',last:action,note:'広場の札を戻した。先に読んだ人には訂正が届いていない。'};
 return {...state,shown:state.draft,read:state.draft,last:action,note:'旅人へ、直した'+state.draft+'の札を届けた。'};
}
const leaving={
 prompt:'西門の知らせを東門のものと間違えて出したとします。案内を読み取った旅人にも訂正が伝わるか、出した札と旅人が見た札を比べよう。',
 controls:editorActions,start:startNotice,send:sendNotice,
 read:state=>[['いま直している札',state.draft],['広場に出ている札',state.shown],['旅人が読んだ案内',state.read??'まだ読んでいない']],
 checks:{
  '東門の下書きと、広場の札が別にある状態を控える':s=>s.last==='east'&&s.shown==='先の案内',
  '先に旅人が読んだ誤った札を控える':s=>s.last==='seen'&&s.read==='東門',
  '広場を戻しても旅人は前のままであることを控える':s=>s.last==='undo'&&s.read==='東門',
  '西門の訂正を旅人に届けた状態を控える':s=>s.last==='deliver'&&s.read==='西門'&&s.shown==='西門'}
};
const unsent=measurement('広場に札を届ける途中で、返事がなかった時があります。まだ送っていない場合と、相手に届いたか分からない場合を、次に行う仕事と一緒に確かめよう。',
 [['event','控えにあったこと',{local:'札はまだ手元にあり、送り出していない',lost:'送り出したが、広場から返事がない',conflict:'広場ではすでに別の係が書き直した'}],
  ['next','係ができること',{retry:'前の札をもう一度送る',read:'広場の今の札を確かめ、下書きを残す'}]],({event,next})=>{
  const state={local:'未送信。下書きは手元にある',lost:'届いたか分からない',conflict:'広場に別の新しい札がある'}[event];
  return [['現在の状態',state],['次に起きること',next==='read'?'今の札と、手元の下書きを見比べられる':event==='local'?'未送信の札を初めて送り出せる':'前の札が重ねて届いたり、今の札を上書きしたりする可能性が残る']];
 },[{event:'local',next:'retry'},{event:'lost',next:'retry'},{event:'lost',next:'read'},{event:'conflict',next:'read'}]);
const recover=[
 playEvents([leaving]),changingConditions([unsent])
];
const recoveredNotice={
 prompts:recover.flatMap(scene=>scene.prompts),controls:stage=>recover[stage].controls(0),start:stage=>recover[stage].start(0),
 apply:(state,action,stage)=>recover[stage].apply(state,action,0),complete:(stage,state)=>recover[stage].complete(0,state),
 pending:(stage,state)=>recover[stage].pending(0,state),view:(state,stage)=>recover[stage].view(state,0)
};
export const workshopRouteCounters={
 'workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter':changingConditions([willing,reply]),
 'workshop-design-a-controller-and-redundant-feedback-for-a-guide-device':changingConditions([controls,touch]),
 'workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo':recoveredNotice,
};
