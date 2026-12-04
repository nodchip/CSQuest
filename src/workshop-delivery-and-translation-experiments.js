import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const transfers={lamp:'ミナは灯をユリに渡した',oil:'ユリはミナから油を受け取った',wick:'ミナはユリから芯を受け取った'};
function readTransfer(key){
  const line=transfers[key];
  const received=line.match(/^(.+)は(.+)から(.+)を受け取った$/);
  if(received)return [received[2],received[1],received[3]];
  const given=line.match(/^(.+)は(.+)を(.+)に渡した$/);
  return [given[1],given[3],given[2]];
}
const transfer=measurement('配達の控えを三枚受け取りました。「渡した」と「受け取った」では、先に書かれた人の役目が違います。控えを替え、誰から誰に何が渡ったか確かめよう。',
  [['note','読む控え',transfers]],
  ({note})=>{
    const [from,to,parcel]=readTransfer(note);
    return [['渡した人',from],['受け取った人',to],['渡った品',parcel]];
  },
  [{note:'lamp'},{note:'oil'},{note:'wick'}],
  ({note})=>picture('控えに残った荷の行方',ctx=>{
    const [from,to,parcel]=readTransfer(note);
    ctx.fillStyle='#a4c3b1';ctx.fillRect(25,57,298,70);
    ctx.fillStyle='#274337';ctx.fillText(transfers[note],36,81);ctx.fillText(from+' → '+to+'　品 '+parcel,36,108);
  }));

const reports={box:'箱は川門に着いた',oil:'油は川門に着かなかった',wick:'芯は朝、川門に着く予定'};
const arrival=measurement('川門に荷がそろうまで、係は控えを受け取ります。「着いた」と「着かなかった」と「着く予定」を一枚ずつ読み、どの荷を取りに行けるか確かめよう。',
  [['note','読む控え',reports]],
  ({note})=>{
    const line=reports[note],phrase=line.slice(line.lastIndexOf('川門に')+3);
    const status=phrase==='着いた'?'配達済み':phrase==='着かなかった'?'未着':'予定';
    return [['配達の欄',status],['控えに残す言葉',phrase],['川門で荷を受け取れるか',status==='配達済み'?'取りに行ける':'まだ取りに行けない']];
  },
  [{note:'box'},{note:'oil'},{note:'wick'}]);

const unclear=measurement('「ミナはユリと別れた。そのあと箱を届けた」と控えにあります。一行目だけで届けた人を決める場合と、担当に聞き取ってから記録する場合を比べよう。',
  [['check','配達者の控え',{first:'最初の名前を使う',wait:'いまある証拠だけ残す',confirm:'川門の受け取り係に聞く'}]],
  ({check})=>{
    const notes=['ミナはユリと別れた','そのあと箱を届けた'];
    if(check==='confirm')notes.push('受け取り係はユリから箱を受け取った');
    const confirmed=notes.at(-1).match(/^受け取り係は(.+)から箱を受け取った$/);
    const courier=confirmed?confirmed[1]:check==='first'?notes[0].split('は')[0]:'分からない';
    return [['帳面の配達者',courier],['控えの根拠',confirmed?notes.at(-1):'届けたという文に名前がない']];
  },
  [{check:'first'},{check:'wait'},{check:'confirm'}]);

const action=['action','門番に伝える指示',{shut:'門を開けない',open:'門を開ける'}];
const align=measurement('もとの知らせは「灯が見えても門は開けず、夜明けまで待って」です。別の土地の言い方に直した札を門番に渡します。門の指示や待つ期限を書き替え、灯が見えたときの行動を比べよう。',
  [action,['until','門番が待つ期限',{dawn:'夜明けまで',lamp:'灯が見えるまで'}]],
  ({action,until})=>[['灯が見えたときの門',action==='open'?'開けた':'閉じたまま'],['門番が待つ期限',until==='dawn'?'夜明け':'灯が見えるまで'],
    ['元の知らせと違う箇所',[action==='open'?'門の指示':'',until==='lamp'?'待つ期限':''].filter(Boolean).join('・')||'なし']],
  [{action:'shut',until:'dawn'},{action:'open',until:'dawn'},{action:'shut',until:'lamp'}],
  ({action,until})=>picture('知らせを読んだ門番の門',ctx=>{
    ctx.fillStyle='#d0ab7b';ctx.fillRect(47,54,112,66);
    ctx.fillStyle=action==='open'?'#f2e3c9':'#9c795c';ctx.fillRect(68,64,70,56);
    ctx.fillStyle='#274337';ctx.fillText(action==='open'?'開いた門':'閉じた門',174,83);
    ctx.fillText(until==='dawn'?'夜明けまで待つ':'灯が見えるまで待つ',174,110);
  }));

const reference=['灯','見える','とき','も','門','開ける','な','夜明け','まで','待つ'];
const variants={
  faithful:{words:['明かり','に','気づいて','も','門','閉じた','まま','夜明け','まで','待つ'],action:'閉じたまま'},
  reversed:{words:['灯','見える','とき','も','門','開ける','夜明け','まで','待つ'],action:'開ける'},
};
function overlappingWords(candidate,size){
  const groups=words=>words.slice(0,words.length-size+1).map((_,i)=>words.slice(i,i+size).join('|'));
  const remaining=groups(reference),items=groups(candidate);
  let count=0;
  for(const group of items){
    const match=remaining.indexOf(group);
    if(match>=0){count++;remaining.splice(match,1);}
  }
  return count+'／'+items.length;
}
const compare=measurement('見本の訳と、別の訳の言葉を一枚ずつ照らします。同じ言葉が多い訳と、言葉は違っても閉じたままにする訳を比べよう。',
  [['version','見本と比べる訳',{faithful:'明かりに気づいても、門は閉じたまま夜明けまで待つ',reversed:'灯が見えるときも、門を開けて夜明けまで待つ'}]],
  ({version})=>{
    const {words,action}=variants[version];
    return [['見本と同じ一語',overlappingWords(words,1)],['見本と同じ並びの二語',overlappingWords(words,2)],['門番がすること',action]];
  },
  [{version:'faithful'},{version:'reversed'}]);

const jobs=['job','頼まれた仕事',{search:'山道の知らせを探す',translate:'別の土地の言い方に直す',assign:'知らせを担当の係に回す'}];
const devices={search:'先に読む札の順',translate:'別の土地の言い方で書いた知らせ',assign:'担当の係の名'};
const match=measurement('書庫には、知らせを探す道具、別の土地の言い方に直す道具、担当の係を選ぶ道具があります。受け取るものが仕事に合うか、一つずつ試そう。',
  [jobs,['tool','使う道具',{search:'先に見る札を並べる',translate:'別の土地の言い方に直す',assign:'係の名前を付ける'}]],
  ({job,tool})=>[['受け取ったもの',devices[tool]],['頼まれた仕事',job===tool?'この控えを渡せる':'別の控えが必要']],
  [{job:'search',tool:'search'},{job:'translate',tool:'search'},{job:'translate',tool:'translate'},{job:'assign',tool:'assign'}]);

export const workshopDeliveryAndTranslationExperiments={
  'workshop-extract-who-carried-what-and-whether-it-arrived':changingConditions([transfer,arrival,unclear]),
  'workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high':changingConditions([align,compare,match]),
};
