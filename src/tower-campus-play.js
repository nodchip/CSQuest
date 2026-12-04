import {campusReach} from './campus-topology.js';
import {spanningCases,spanningExpected} from './spanning-tree-election.js';
import {vlanRun} from './vlan-separation.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const groups=measurement('AからCへ手紙を送ります。AとCが同じ青の組にいる時と、Cを赤へ移した時に、どの口から出て届くか比べよう。',
 [['group','Cがいる組',{blue:'Aと同じ青',red:'別の赤'}]],
 ({group})=>{
  const event=vlanRun(group==='red'?['toggle','ac']:['ac']).events.at(-1);
  return [['手紙が出た口',event.out.join('と')],['Cへの手紙',event.delivered?'届いた':'別の組なので届かない']];
 },[{group:'blue'},{group:'red'}]);
const learned=measurement('BからAへ返事を送ります。中継する箱が一通も見ていない場合と、Aが先に知らせを出して口を覚えた場合を比べよう。',
 [['seen','箱が先に受け取った知らせ',{none:'何もない',before:'口1からAの知らせを受けた'}]],
 ({seen})=>{
  const trial=vlanRun(seen==='before'?['ac','ba']:['ba']);
  const event=trial.events.at(-1);
  return [['Aを覚えていたか',event.known===null?'まだ覚えていなかった':'口'+event.known+'を覚えていた'],
   ['返事が出た口',event.out.join('と')],['今の控えにあるB',trial.table.blue.B]];
 },[{seen:'none'},{seen:'before'}]);
const bundled=measurement('二つの学び舎が同じ線を使います。入口の学び舎の札を付けてから渡す場合と、札がなかったり別の番号だったりする場合に、出口がどこへ渡すか見よう。',
 [['tag','入口で付ける札',{ten:'10番',twenty:'20番',missing:'付けない'}]],
 ({tag})=>{
  const assignment={ten:'10番の学び舎',twenty:'20番の学び舎',missing:'どの学び舎か判別できず預かる'};
  return [['出口の渡し先',assignment[tag]],['机まで運ぶときの札',tag==='missing'?'机へは出さない':'組の札を外す']];
 },[{tag:'ten'},{tag:'twenty'},{tag:'missing'}]);
const paths=measurement('A、B、Cの塔を三角に結びます。番号の一番小さい塔を起点にして、同じ知らせが回り続けないよう、一か所の出口を止めます。小さい番号を付ける塔を替えて、止まる口を比べよう。',
 [['order','一番小さい番号',{first:'Aの番号1',second:'Bの番号1'}]],
 ({order})=>{
  const {ids,mask}=spanningCases[order],tree=spanningExpected(ids,mask);
  const blocked=Object.entries(tree.roles).find(([,role])=>role==='blocked')?.[0];
  return [['起点',tree.root],['止まる口',blocked]];
 },[{order:'first'},{order:'second'}]);
const alternate=measurement('最初はAからCへの近道があり、CからBへの口は使いません。AからCへの道を使えなくして、Cの口を選び直す場合と決まりを変えない場合を比べよう。',
 [['rules','止める口の決まり',{stale:'故障の前のまま',revised:'道路を見て決め直す'}]],
 ({rules})=>{
  const {ids,mask}=spanningCases.failure;
  const tree=spanningExpected(ids,rules==='revised'?mask:spanningCases.first.mask);
  const canCross=tree.roles['BC:C']==='root';
  return [['CからBへ進めるか',canCross?'進める':'待機したまま'],
   ['Cが使える道',canCross?'C→B→A':'切れた道の手前で止まる']];
 },[{rules:'stale'},{rules:'revised'}]);
const steps=['local','merge','central'];
const relayNames={local:'机のそばの箱',merge:'学び舎を束ねる塔',central:'地域を結ぶ塔'};
const hierarchy=playEvents([{
 prompt:'一つの机から別の学び舎へ知らせを出します。机のそばの箱、学び舎を束ねる塔、地域を結ぶ塔の札を、実際に知らせを渡す順に並べると道がつながります。',
 controls:{...relayNames,reset:'札を外して試し直す'},
 start:()=>({chain:[]}),
 send(state,action){
  if(action==='reset')return {chain:[],note:'最初の机に戻った。'};
  if(state.chain.includes(action))return {...state,note:'その札はもう置いてある。'};
  return {chain:[...state.chain,action],note:relayNames[action]+'を置いた。'};
 },
 read(state){
  const mismatch=state.chain.findIndex((id,index)=>id!==steps[index]);
  return [['置いた札',state.chain.map(id=>relayNames[id]).join(' → ')||'まだない'],
   ['知らせの行方',mismatch!==-1?(mismatch+1)+'枚目でつながらない':state.chain.length===steps.length?'別の学び舎へ向かう道に出た':'次の札を待つ']];
 },
 checks:{'三つの段を通る知らせ':state=>state.chain.join()===steps.join()},
}]);
const failure=measurement('二つの学び舎は、一つのまとめ塔を通って書庫へ知らせを出します。書庫への道を二本にしたうえで、一方の道が切れた時と、二本がつながる塔が止まった時を比べよう。',
 [['fault','止まった所',{uplink:'書庫への道の片方',switch:'まとめる塔'}]],
 ({fault})=>Object.entries(campusReach('redundant',fault)).map(([name,reached])=>['学び舎'+name,reached?'書庫へ届く':'書庫へ届かない']),
 [{fault:'uplink'},{fault:'switch'}]);
const capacity=measurement('二つの学び舎から四刻続けて知らせが届きます。書庫へ運べるのは一刻に10通。片方だけが毎刻6通の時と、両方から6通ずつ来る時で、残る知らせを数えよう。',
 [['sources','知らせを出す場所',{single:'学び舎Aだけ',together:'AとBの両方'}]],
 ({sources})=>{
  const arrivals=sources==='single'?6:12;
  const ticks=4;
  return [['一刻に届く数',arrivals],['運んだ合計',ticks*Math.min(arrivals,10)],
   ['運べずに残った数',ticks*Math.max(0,arrivals-10)]];
 },[{sources:'single'},{sources:'together'}]);
const extra=measurement('三つ目の学び舎をつなぐ案を選びます。予備の道があっても、同じ塔を通り、知らせが重なる時間もあります。届く場所と一刻に運べる数、三角の道をどう使うかを別々に確かめよう。',
 [['review','点検する所',{route:'机と塔のつなぎ先',fault:'道と塔の故障',capacity:'運べる知らせの数',loop:'予備の道の輪'}]],
 ({review})=>{
  const observations={
   route:[['三つ目の便の入口','学び舎の箱からまとめ塔へ']],
   fault:[['片道の故障',campusReach('redundant','uplink').A?'別の道がある':'別の道がない'],['まとめる塔の故障',campusReach('redundant','switch').A?'届く':'届かなくなる']],
   capacity:[['三つの学び舎から来る数',6*3],['運びきれない数',6*3-10]],
   loop:[['予備の道','輪ができる接続は使う口を決めておく']],
  };
  return observations[review];
 },[{review:'route'},{review:'fault'},{review:'capacity'},{review:'loop'}]);
const trials=changingConditions([groups,learned,bundled,paths,alternate,failure,capacity,extra]);
const model=stage=>stage===5?hierarchy:trials;
const index=stage=>stage<5?stage:stage===5?0:stage-1;
export const towerCampusPlay={
 prompts:[...trials.prompts.slice(0,5),...hierarchy.prompts,...trials.prompts.slice(5)],
 start:stage=>model(stage).start(index(stage)),
 controls:stage=>model(stage).controls(index(stage)),
 apply:(state,action,stage)=>model(stage).apply(state,action,index(stage)),
 view:(state,stage)=>model(stage).view(state,index(stage)),
 complete:(stage,state)=>model(stage).complete(index(stage),state),
 pending:(stage,state)=>model(stage).pending(index(stage),state),
};
