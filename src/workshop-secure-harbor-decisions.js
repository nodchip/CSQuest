import { changingConditions, measurement } from './workshop-measurements.js';

const fogDays = Array.from({length:100},(_,i)=>({
 danger: i<20,
 watch: i<14 || (i>=20&&i<24),
 bell: i<19 || (i>=20&&i<45),
 independent: i<18 || (i>=20&&i<31),
}));
const alarms={human:'見張りだけの判断',bell:'見張り台が鳴らす合図をそのまま使う',both:'合図が鳴ったら別の観測と照らし合わせる'};
function alarmResults(mode){
 const alert={human:day=>day.watch,bell:day=>day.bell,both:day=>day.bell&&day.independent}[mode];
 const hit=fogDays.filter(day=>day.danger&&alert(day)).length;
 const falseAlarm=fogDays.filter(day=>!day.danger&&alert(day)).length;
 return [['危ない日20回のうち知らせた回数',hit],['危ないのに知らせなかった回数',20-hit],
  ['安全な日80回のうち鳴った回数',falseAlarm]];
}
const fog = measurement('港の見張りが、危なかった日20回と安全な日80回の控えを持ってきました。見張り、見張り台の合図、別の観測と照らし合わせる方法で、何回知らせが出るか数えよう。',
 [['method','知らせ方',alarms]],({method})=>alarmResults(method),Object.keys(alarms).map(method=>({method})));
const review = measurement('見張り台の合図を使うことになりました。天気が変わった時、別の観測と合わない時、確認が立て込んだ時に、どの控えを見るか比べよう。',
 [['event','見張りが気づいたこと',{snow:'霧に加えて雪が降り始めた',conflict:'見張り台の合図と灯りの見え方が合わない',queue:'知らせを見直す係が立て込んでいる'}]],
 ({event})=>[['係が次に確かめること',{snow:'新しい天気で試し、危ないのに気づかない回数も数える',
  conflict:'別の観測が同じ台に頼っていないか、時刻と出所を読む',
  queue:'確かめるまでの待ち時間と、急ぎの知らせを先に渡せたかを見る'}[event]]],
 [{event:'snow'},{event:'conflict'},{event:'queue'}]);

const policies={
 owner:'帳面を預かる人が、読む人と許しの期限を決める',
 central:'港全体が決めた区分で扱う',
 job:'便を受け持つ役の人に許す',
 checks:'地区・時刻・用件を照らし合わせる',
};
const users={
 holder:{label:'今日の内だけ持ち主から許しを受けた、東の便の係',owner:true,central:false,role:true,scope:true},
 prior:{label:'昨日までの許しを持つ、担当外の地区の係',owner:false,central:false,role:false,scope:false},
 audit:{label:'港全体の許しと現在の用件がある、名簿点検の係',owner:false,central:true,role:false,scope:true},
};
function access(policy,user) {
 const person=users[user];
 return {owner:person.owner,central:person.central,job:person.role,checks:person.scope}[policy];
}
const clearance = measurement('一冊の舟の帳面を読んでよいか、四つの約束で調べます。同じ人が持つ札でも、持ち主の許し、港全体の区分、受け持った役、今の用件で返事が変わるか確かめよう。',
 [['policy','窓口が使う約束',policies],
  ['user','帳面を読みに来た人',Object.fromEntries(Object.entries(users).map(([key,{label}])=>[key,label]))]],
 ({policy,user})=>[['その人が帳面を開けるか',access(policy,user)?'開ける':'開けない']],
 [{policy:'owner',user:'holder'},{policy:'owner',user:'prior'},{policy:'central',user:'holder'},
  {policy:'central',user:'audit'},{policy:'job',user:'holder'},{policy:'checks',user:'audit'}]);
const counts={owner:['帳面とその人への許し'],job:['その人の受け持ち','受け持ちに合わせた許し'],
 checks:['旅人の地区','帳面の地区','今の時刻']};
const lookup = measurement('新しい相談があるたびに、係は必要な約束を読み直します。この帳面の三つの決まりでどの控えを何回開いたか数えよう。',
 [['policy','確かめる約束',{owner:policies.owner,job:policies.job,checks:policies.checks}]],
 ({policy})=>[['開いた控え',counts[policy].join('、')],['開いた回数',counts[policy].length+'回']],
 Object.keys(counts).map(policy=>({policy})));

const seals = {
 wax:['保管庫が手紙に押した印','本物の印。書かれた期限は過ぎている'],
 register:['地区が別に持つ印の控え','今の担当と、今日も使える印を読める'],
 received:['港の受け取り係が前に残した控え','以前に同じ保管庫から届いた。今日の印は別に確かめる'],
};
const checkSeal=measurement('港に新しい写しが届きました。保管庫の印、地区の台帳、前に受け取った控えを開き、今日の写しについてそれぞれ何を確かめられるか見よう。',
 [['seal','読む控え',Object.fromEntries(Object.entries(seals).map(([key,[label]])=>[key,label]))]],
 ({seal})=>[['今日の写しについて分かったこと',seals[seal][1]]],Object.keys(seals).map(seal=>({seal})));
const copySource={gate:['港の入り口の窓口','中央の帳面'],room:['港の別棟','中央の帳面'],region:['地区の点検係','別に保管した点検の控え']};
const checkTwice=measurement('港の入り口で印を調べたあと、別の控えも確認します。別の建物でも元の帳面が同じなら、証拠が一つのままかを確かめよう。',
 [['second','次に確認する場所',{room:copySource.room[0],region:copySource.region[0]}]],
 ({second})=>{
  const sources=new Set([copySource.gate[1],copySource[second][1]]);
  return [['照らし合わせた元の記録',[...sources].join('、')],['別々に保管した控えの数',sources.size+'件']];
 },[{second:'room'},{second:'region'}]);

const stations = {
 public:['広場の掲示', ['出航の時刻', '運休の知らせ']],
 archive:['保管庫の机', ['旅人の申込札', '担当する便']],
 portable:['見回りに持ち歩く道具', ['担当する便の今の状態']],
};
const place = measurement('港の時刻を知りたい旅人、受付の控えを読む係、見回りに行く係がいます。三つの場所でどの情報を持つ必要があるか調べよう。',
 [['place','見に行く場所',Object.fromEntries(Object.entries(stations).map(([key,[label]])=>[key,label]))]],
 ({place})=>[['ここに置くもの',stations[place][1].join('、')]],Object.keys(stations).map(place=>({place})));
const lost=measurement('見回りの道具を係がなくしました。保管庫で新しい閲覧を止めたとき、道具に残った控えまで消えるか確かめます。道具へ知らせを届けられない場合も試そう。',
 [['guard','控えが残る道具の備え',{none:'新しく開ける許しだけ止める',small:'道具に置く控えを減らし、鍵で守る',clear:'保管庫から道具に片づける指示を送る'}],
  ['connection','道具への知らせ',{down:'まだ届けられない',up:'道具に指示が届いて、片づけたと返事が来た'}]],
 ({guard,connection})=>[['保管庫の新しい閲覧','止めた'],
  ['道具にすでに残っていた控え',guard==='none'?'許しを止める前に置いた控えは残る':
   guard==='small'?'必要だった少量の控えが鍵で守られている':
   connection==='up'?'控えを片づけたと道具から確認できた':'指示が届くまで、控えが残っていると扱う']],
 [{guard:'none',connection:'down'},{guard:'small',connection:'down'},{guard:'clear',connection:'down'},
  {guard:'clear',connection:'up'}]);

function gateStatus(signal,order,area) {
 if(signal!=='agree')return '動かさず、係が現地で位置を確認する';
 if(order==='missing')return '動かさず、新しい合図が届くまで待つ';
 if(area==='busy')return '動かさず、周りの人と荷が離れるまで待つ';
 return '今の係が確認し、模型の水門を動かした';
}
const floodgate=measurement('展示の小さな水門を動かします。開き具合を見る二つの道具、今の係からの合図、周りに人や荷がいないかの三つがそろうか確かめよう。',
 [['signal','二つの位置の札',{disagree:'開いていると閉じているで違う',agree:'二つが同じ位置を示す'}],
  ['order','係の合図',{current:'今の係から届いた',missing:'連絡が止まり、新しい合図はない'}],
  ['area','模型の周り',{busy:'荷がすぐ近くにある',clear:'人も荷も離れている'}]],
 ({signal,order,area})=>[['模型の動き',gateStatus(signal,order,area)]],
 [{signal:'disagree',order:'current',area:'busy'},{signal:'agree',order:'current',area:'busy'},
  {signal:'agree',order:'missing',area:'clear'},{signal:'agree',order:'current',area:'clear'}]);
const safe = measurement('二つの位置の道具は、同じ灯りを動かす力を使っています。それが止まったときと、連絡だけ途切れたときで、別に用意した停止の仕掛けがどんな役に立つか調べよう。',
 [['failure','試す日の様子',{power:'位置を測る二つの道具が同時に止まった',signal:'待っても新しい合図が届かない'}],
  ['guard','模型に置く仕掛け',{remote:'離れた係からの指示だけで停止する',local:'知らせや位置の道具と別に、現地で位置を保てる'}]],
 ({failure,guard})=>[['確かめたこと',failure==='power'?'二つとも位置を教えられない':'遠くから今の指示を受け取れない'],
  ['模型の備え',guard==='local'?'位置を保ち、係がその場で確認できる':'その場で位置を保てる仕掛けは別に用意していない']],
 [{failure:'power',guard:'remote'},{failure:'power',guard:'local'},{failure:'signal',guard:'local'}]);

export const secureHarborDecisions = {
 'workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors':changingConditions([fog,review]),
 'workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands':changingConditions([clearance,lookup]),
 'workshop-review-evidence-before-trusting-an-external-archive':changingConditions([checkSeal,checkTwice]),
 'workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service':changingConditions([place,lost]),
 'workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree':changingConditions([floodgate,safe]),
};
