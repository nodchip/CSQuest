import {roamingAvailable} from './wireless-roaming.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const frameParts={
 destination:{label:'届け先の印',bytes:Array(6).fill(255)},
 sender:{label:'差出人の印',bytes:[2,0,0,0,0,10]},
 kind:{label:'知らせの種類',bytes:[8,6]},
 text:{label:'知らせと余白',bytes:[0,1,8,0,6,4,0,1,2,0,0,0,0,10,192,0,2,1,0,0,0,0,0,0,192,0,2,2]},
 seal:{label:'末尾の確認印',bytes:[]},
};
const frameOrder=Object.keys(frameParts);
const sealBytes=4,minBody=46;
const padded=(bytes,count)=>[...bytes,...Array(count).fill(0)];
function frameContent(parts,pad){
 return parts.flatMap(name=>name==='text'?padded(frameParts.text.bytes,pad):frameParts[name].bytes);
}
export function towerSeal(bytes){
 let remainder=0xffffffff;
 for(const byte of bytes){
  remainder^=byte;
  for(let bit=0;bit<8;bit++)remainder=(remainder>>>1)^((remainder&1)?0xedb88320:0);
 }
 return ((remainder^0xffffffff)>>>0).toString(16).toUpperCase().padStart(8,'0');
}
const padNeeded=minBody-frameParts.text.bytes.length;
const arranging=playEvents([{
 prompt:'隣の机の印を知りたいので、同じ線につながる机に手紙を出します。受け手が先に自分宛か確かめ、それから差出人、手紙の種類、知らせを読める順に札を並べよう。最後に確認印を添えてください。',
 controls:{...Object.fromEntries(frameOrder.map(name=>[name,frameParts[name].label+'を添える'])),undo:'最後の札を下ろす',clear:'札をすべて下ろす'},
 start:()=>({parts:[]}),
 send(state,action){
  if(action==='clear')return {parts:[],note:'机を空にしました。'};
  if(action==='undo')return {parts:state.parts.slice(0,-1),note:state.parts.length?'最後の札を下ろしました。':'まだ札がありません。'};
  if(state.parts.includes(action))return {...state,note:'その札はもう載っています。'};
  return {parts:[...state.parts,action],note:frameParts[action].label+'を載せました。'};
 },
 read({parts}){
  const mismatch=parts.findIndex((name,index)=>name!==frameOrder[index]);
  const read=parts.length===frameOrder.length;
  return [['並べた順',parts.map(name=>frameParts[name].label).join(' → ')||'まだない'],
   ['受け手の返事',mismatch!==-1?String(mismatch+1)+'枚目に'+frameParts[frameOrder[mismatch]].label+'が必要':read?'順に読めた':'次の札を待っている']];
 },
 checks:{'五枚を受け手が読める順に並べ、結果を記す':state=>state.parts.length===frameOrder.length&&state.parts.every((name,index)=>name===frameOrder[index])},
}]);
const padding=measurement('知らせは28ます、受け手が待つ本文と余白は合わせて46ます以上です。何ます足すと受け取れるか、番号札と確認印を含む長さも数えよう。',
 [['pad','加える余白',{none:'足さない',exact:'18ます足す'}]],
 ({pad})=>{
  const count=pad==='exact'?padNeeded:0;
  return [['本文と余白',frameParts.text.bytes.length+count+'ます'],
   ['札から確認印まで',frameContent(frameOrder,count).length+sealBytes+'ます'],
   ['受け手の返事',frameParts.text.bytes.length+count>=minBody?'必要な長さがある':'まだ短い']];
 },[{pad:'none'},{pad:'exact'}]);
const seal=measurement('受け取った知らせを、最後に付いた確認印と照らします。まずそのまま確かめ、次に余白の最後の灯を一つ反転させ、届くはずの印と比べよう。',
 [['damage','受け取った知らせ',{clean:'そのまま',changed:'余白の灯を一つ反す'}]],
 ({damage})=>{
  const sent=frameContent(frameOrder,padNeeded);
  const received=sent.slice();
  if(damage==='changed')received[received.length-1]^=1;
  const previous=towerSeal(sent),current=towerSeal(received);
  return [['付いていた印',previous],['受け手が作った印',current],
   ['受け手の返事',previous===current?'印が一致した':'印が違うので受け取らない']];
 },[{damage:'clean'},{damage:'changed'}]);
const wire=measurement('両端の係が今すぐ知らせを出します。送りと受け取りを同時に使える線と、一つの通り道を取り合う古い線を比べよう。',
 [['wire','線の使い方',{both:'送りと受け取りを同時に使える',shared:'同じ通り道を二人で使う'}]],
 ({wire})=>{
  const carriers=wire==='both'?[['甲→乙'],['乙→甲']]:[['甲→乙','乙→甲']];
  return [['届いた知らせ',carriers.filter(lane=>lane.length===1).flat().join('・')||'どちらも届かない'],
   ['重なった知らせ',carriers.filter(lane=>lane.length>1).flat().join('・')||'なし']];
 },[{wire:'both'},{wire:'shared'}]);
function waitOnTheWind(freeze,slots){
 let remaining=3,collisions=0,sent=false;
 for(const air of slots){
  if(sent)break;
  if(air==='busy'&&freeze)continue;
  if(--remaining!==0)continue;
  sent=true;
  if(air==='busy')collisions++;
 }
 return {remaining,collisions,sent};
}
const wait=measurement('Aは1刻空くと長い知らせを出し、Bは3刻待ちます。Aが送る間、Bが残りを止める場合とそのまま数える場合を試そう。この試しではAが送り終えたら、次に空いた刻から数え直します。',
 [['count','Bの数え方',{pause:'Aが送る間は止める',keep:'Aが送る間も数える'}]],
 ({count})=>{
  const busy=['idle','busy','busy','busy'];
  const during=waitOnTheWind(count==='pause',busy);
  const after=waitOnTheWind(count==='pause',[...busy,'idle','idle']);
  return [['Aが送り終えたときの残り',during.remaining+'刻'],
   ['Bが送れたか',after.sent&&!after.collisions?'空いてから送れた':'Aの知らせと重なった']];
 },[{count:'pause'},{count:'keep'}]);
const overlap=measurement('AとCから塔に声が届きます。二人は互いの声を聞けない谷にいます。二人が同時に声を出すときと時間をずらしたときを比べよう。',
 [['time','Cが送る刻',{same:'Aと同じ',later:'Aの次'}]],
 ({time})=>{
  const slots=time==='same'?[['A','C']]:[['A'],['C']];
  return [['塔で聞き取れた声',slots.filter(slot=>slot.length===1).flat().join('、')||'なし'],
   ['声が重なった刻',slots.filter(slot=>slot.length>1).length+'刻']];
 },[{time:'same'},{time:'later'}]);
const returns=measurement('使いが1人に知らせを渡します。知らせが消えた場合と、知らせは届いたのに返事だけが消えた場合に、送り手から何が見えるか確かめよう。',
 [['loss','なくすもの',{none:'なくさない',letter:'知らせ',reply:'届いたという返事'}]],
 ({loss})=>{
  const delivered=loss!=='letter';
  const confirmed=delivered&&loss!=='reply';
  return [['相手に知らせが渡ったか',delivered?'渡った':'渡らなかった'],
   ['送り手の次の仕事',confirmed?'返事を確認して終了':'成功が分からない。待ち直し、回数の上限まで再送']];
 },[{loss:'none'},{loss:'letter'},{loss:'reply'}]);
const moving=measurement('使いが丘から谷へ歩きました。丘の灯台を使い続けるか、谷で見つけ直した灯台を使うかを試そう。',
 [['tower','使う灯台',{a:'丘の灯台A',b:'谷の灯台B'}]],
 ({tower})=>[['谷で届く灯台',roamingAvailable('valley').map(id=>id.toUpperCase()).join('、')],
  ['知らせの行方',roamingAvailable('valley').includes(tower)?'つなぎ直してから送れた':'灯台の範囲外で届かない']],
 [{tower:'a'},{tower:'b'}]);
const compare=changingConditions([padding,seal,wire,wait,overlap,returns,moving]);
const exercise=stage=>stage===0?arranging:compare;
const index=stage=>stage===0?0:stage-1;
export const towerWiredPlay={
 prompts:[...arranging.prompts,...compare.prompts],
 start:stage=>exercise(stage).start(index(stage)),
 controls:stage=>exercise(stage).controls(index(stage)),
 apply:(state,action,stage)=>exercise(stage).apply(state,action,index(stage)),
 view:(state,stage)=>exercise(stage).view(state,index(stage)),
 complete:(stage,state)=>exercise(stage).complete(index(stage),state),
 pending:(stage,state)=>exercise(stage).pending(index(stage),state),
};
