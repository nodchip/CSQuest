import { changingConditions, measurement } from './workshop-measurements.js';
import { seatOutcome } from './workshop-se-validation-models.js';

const list=[{id:4,hour:13},{id:6,hour:11},{id:8,hour:9}];
const varieties={usual:'番号順の一覧',fields:'各便に船着き場の欄を増やした一覧',early:'時刻順に並べ直した一覧'};
const readers={byId:'4番の欄を探す道具',fixed:'決めた二欄だけ受け取る道具',first:'最初の一行をそのまま開く道具'};
function receiving(version, reader){
 const trips=version==='early'?list.toSorted((a,b)=>a.hour-b.hour):list;
 if(reader==='fixed'&&version==='fields')return '三欄になって読めない';
 const trip=reader==='first'?trips[0]:trips.find(({id})=>id===4);
 return trip.id+'番の便。'+trip.hour+'時';
}
const clients=measurement('便の一覧に船着き場を足したいそうです。番号を探す、欄の数を合わせる、最初の行を開く、という三つの道具へ同じ一覧を渡そう。',
 [['version','窓口から出す一覧',varieties],['reader','旅人の側が使う道具',readers]],
 ({version,reader})=>[['旅人の道具の返事',receiving(version,reader)]],
 [{version:'usual',reader:'byId'},{version:'fields',reader:'byId'},{version:'fields',reader:'fixed'},
  {version:'usual',reader:'first'},{version:'early',reader:'first'}]);
const alternative=measurement('案内の決まりには、便の番号と時刻を返すと書いてあります。全部の窓口に新しい札を渡す場合と、切り替えを申し込んだ窓口だけへ渡す場合を試そう。',
 [['rule','広場で受け付ける方法',{all:'全員へ欄が増えた一覧を渡す',opt:'新しい欄が欲しいと申し込んだ窓口にだけ新しい一覧を渡す'}],
  ['reader','受け取りを調べる道具',{fixed:readers.fixed,byId:readers.byId}]],
 ({rule,reader})=>[['窓口から渡す一覧',rule==='opt'&&reader==='fixed'?'今までの二欄':'三欄'],
  ['旅人の道具の返事',receiving(rule==='opt'&&reader==='fixed'?'usual':'fields',reader)]],
 [{rule:'all',reader:'fixed'},{rule:'opt',reader:'fixed'},{rule:'opt',reader:'byId'}]);

const fee={west:2,east:3};
function original(free,count,desk){
 if(desk==='west'){
  const accepted=Number.isInteger(count)&&count>0&&count<=free;
  return {accepted,total:accepted?count*2:0,remaining:accepted?free-count:free};
 }
 if(!Number.isInteger(count)||count<1||count>free)return {accepted:false,total:0,remaining:free};
 return {accepted:true,total:count*3,remaining:free-count};
}
function shared(free,count,desk){
 const outcome=seatOutcome(free,count);
 const accepted=outcome.path==='申込の確定';
 return {accepted,total:accepted?count*fee[desk]:0,remaining:outcome.free};
}
const example={normal:[4,2],limit:[2,4]};
const feeGuide=measurement('二つの窓口は受け付ける数の決まりが同じですが、荷物一つにかかる銅貨は別です。決まりを一枚にまとめる前と後で、返事と銅貨を比べよう。',
 [['desk','申し込む窓口',{west:'西。荷一つに銅貨2枚',east:'東。荷一つに銅貨3枚'}],
  ['case','渡す札',{normal:'空き4つに、荷を二つ預ける',limit:'空き2つに、荷を四つ預ける'}]],
 ({desk,case:task})=>{
  const [free,count]=example[task],before=original(free,count,desk),after=shared(free,count,desk);
  return [['まとめる前と後の料金',before.total+'枚 → '+after.total+'枚'],
   ['まとめる前と後の空き',before.remaining+'つ → '+after.remaining+'つ'],
   ['返事',after.accepted?'預かった印を返す':'札を返し、預からない']];
 },[{desk:'west',case:'normal'},{desk:'east',case:'normal'},{desk:'east',case:'limit'}]);
const calculations = measurement('新旧の窓口で、預かる数が残りより多い時や、半分の荷を頼まれた時も試し直します。一つの窓口だけで試した場合と、二つとも同じ条件で確かめた場合を比べよう。',
 [['desk','試した窓口',{east:'東の机だけ',both:'東と西の机'}]],
 ({desk})=>{
  const choices=desk==='east'?['east']:['east','west'];
  let count=0,changed=0;
  for(const free of [0,2,4])for(const amount of [-1,0,1,2,4,5,1.5])for(const place of choices){
   count++;
   const before=original(free,amount,place),after=shared(free,amount,place);
   if(before.accepted!==after.accepted||before.total!==after.total||before.remaining!==after.remaining)changed++;
  }
  return [['試した申込',count+'件'],['返事・料金・空きのどれかが変わった申込',changed+'件']];
 },[{desk:'east'},{desk:'both'}]);

const names=[
 {where:'外の机で道具を名付ける',id:'old',name:'よやく'},
 {where:'外の机から道具を呼ぶ',id:'old',name:'よやく'},
 {where:'窓口の案内文',id:'text',name:'よやく'},
 {where:'内側の違う道具を呼ぶ',id:'inner',name:'よやく'},
 {where:'離れた係が最初の道具を呼ぶ',id:'old',name:'よやく'},
];
const rename = measurement('外の机の「よやく」という道具を「うけつけ」に変えます。同じ名前の別の道具や、窓口に出す文もあります。文字が同じなら全部変える方法と、指す先を確かめる方法を比べよう。',
 [['action','名札を直す方法',{all:'「よやく」と書いた札を全部変える',bound:'外の机の道具を指している札だけ変える'}]],
 ({action})=>{
  const changed=names.filter(({id,name})=>action==='all'?name==='よやく':id==='old');
  return [['名前を変えた札',changed.map(({where})=>where).join('、')],
   ['変えた札の数',changed.length+'枚'],['内側の別の道具',action==='all'?'名前が変わった':'前の名前のまま']];
 },[{action:'all'},{action:'bound'}]);

const diagnostics = measurement('新しい名札で二つの札を渡します。数字の席数と、文字で書いた席数を渡した場合に、道具を動かす前の点検と実際の返事を比べよう。',
 [['card','渡す席数の札',{number:'2と数字で書いた札',name:'「二つ」と言葉で書いた札'}]],
 ({card})=>{
  const count=card==='number'?2:'二つ';
  const result=seatOutcome(4,count);
  return [['動かす前の点検',typeof count==='number'?'数の欄として読める':'数が要る場所に文字の札がある'],
   ['数の決まりの返事',result.reason],['残った空き',result.free+'席']];
 },[{card:'number'},{card:'name'}]);

export const seRefactorChecks={
 'workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it':changingConditions([clients,alternative]),
 'workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results':changingConditions([feeGuide,calculations]),
 'workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics':changingConditions([rename,diagnostics]),
};
