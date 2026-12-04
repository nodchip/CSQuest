import { changingConditions, measurement } from './workshop-measurements.js';

const stopOptions = {
 drawings: '備品の絵を載せた棚を閉じる',
 lights: '通りの灯りの元を止める',
 rescue: '救護の場所を示す札を古いままにする',
};
const places = [
 ['補修の飾りを決める係','drawings'],
 ['桟橋を歩く旅人','lights'],
 ['夜の窓口への通り','lights'],
 ['救護へ行く夜の通り','lights'],
 ['救護の場所を探す旅人','rescue'],
];
const dependencies = measurement('夜の港で大事な仕事が止まると、どこが困るか調べます。絵の棚、通りの灯り、救護の案内を一つずつ確かめ、影響が届く場所を見よう。',
 [['stop','一つずつ確かめる物',stopOptions]],({stop})=>[
  ['影響が出る場所',places.filter(([,asset])=>asset===stop).map(([label])=>label).join('、')],
  ['困ること',{drawings:'新しい飾りを決めるのは翌朝になる',
    lights:'夜の窓口と救護の通りを歩きにくくなる',rescue:'以前の札を信じた旅人が違う場所へ向かう'}[stop]],
 ],Object.keys(stopOptions).map(stop=>({stop})));

const safeguard = measurement('灯りの代わりになる道具、救護の新しい札、受付の名簿があります。必要な人が使えるか、渡してはいけない行まで見えないかを調べよう。',
 [['asset','調べるもの',{power:'灯りを点ける道具',guide:'救護の場所の札',names:'旅人の名簿'}],
  ['rule','使い方',{usual:'いつも通り',ready:'港で決めた備えを使う'}]],
 ({asset,rule})=>{
  const outcomes={
   power:['遠くから点けても灯りがつかない','別の電源と現地の手で灯りがついた'],
   guide:['古い場所を示す札をそのまま読んだ','今の係が直した。古い控えには時刻を示した'],
   names:['必要のない行も同じ棚の係に見える','担当の係に必要な行だけ渡した'],
  };
  return [['係が確かめたこと',outcomes[asset][rule==='ready'?1:0]]];
 },[{asset:'power',rule:'usual'},{asset:'power',rule:'ready'},{asset:'guide',rule:'ready'},{asset:'names',rule:'ready'}]);

const roles = {
 council: ['評議会の席','港が守る目標と、どこまで遅れを受け入れるかを決める'],
 leader: ['窓口を管理する係の机','係を割り当てて試運転し、かかった時間と手直しを評議会へ渡す'],
 desk: ['受付を動かす係の机','確認した相手だけに札を渡し、止まった時に写しを開く'],
};
const duties = measurement('港の灯りを戻すまでの決まりを作ります。評議会、窓口をまとめる係、受付の机が、それぞれ何を決めて何をするか調べよう。',
 [['role','帳面を読む場所',Object.fromEntries(Object.entries(roles).map(([key,[label]])=>[key,label]))]],
 ({role})=>[['その場で行うこと',roles[role][1]]],Object.keys(roles).map(role=>({role})));

const report = measurement('港は、止まってから30分以内に窓口を開けたいと決めました。二つの訓練の控えで目標を確かめ、どの席に報告するか調べよう。',
 [['test','読む控え',{first:'最初の訓練：42分で開いた',fixed:'受け渡しをそろえた訓練：26分で開いた'}],
  ['share','結果を届ける先',{workers:'窓口の係の机',council:'評議会の席'}]],
 ({test,share})=>{
  const time=test==='first'?42:26;
  return [['目標との差',time>30?time-30+'分遅れた':30-time+'分早く開いた'],
   ['受け取った側の次の仕事',share==='workers'?'手順を直してもう一度試す':'残る心配と、いつ確認するかを決める']];
 },[{test:'first',share:'workers'},{test:'first',share:'council'},{test:'fixed',share:'council'}]);

const authorize = measurement('時刻を直す札を、今日の係、昨日の係、担当外の便の係が持ってきました。誰の札を受け取るか確かめ、掲示と控えがどう変わるか見よう。',
 [['role','変更を頼んだ人',{current:'今日の東の便の係',prior:'昨日までの東の便の係',other:'今日の西の便の係'}]],
 ({role})=>{
  const accepted=role==='current';
  return [['東の便の時刻',accepted?'11時に直した':'10時のまま'],
   ['係の帳面',accepted?'受付。担当と時刻の変更を残した':'拒否。頼んだ担当と返事を残した']];
 },[{role:'current'},{role:'prior'},{role:'other'}]);
const accessible = measurement('さっきまで動いていた掲示が止まりました。旅人が読める時刻と、係があとで調べられる控えを別にして、掲示の代わりを試そう。',
 [['connection','広場から見える掲示',{now:'新しい時刻を受け取れる',cut:'港と連絡が取れず、10時と書いた写しだけがある'}],
  ['reader','見に来た人',{guest:'今日の便を探す旅人',auditor:'控えを点検する担当の係'}]],
 ({connection,reader})=>[
  ['案内に出た時刻',connection==='now'?'確認した時刻は11時':'前に写した案内は10時。今の時刻は確認中'],
  ['誰が直したかを記した控え',reader==='guest'?'旅人の掲示には出さない':'係が専用の帳面を開ける'],
 ],[{connection:'now',reader:'guest'},{connection:'cut',reader:'guest'},{connection:'cut',reader:'auditor'}]);

const policy = {
 all:['港全体の決まり','旅人の情報を必要な仕事と係だけに使う'],
 carry:['持ち歩く道具の決まり','失くした時に係へ連絡し、不要な控えは早く片づける'],
 ledger:['渡し舟の帳面の決まり','便の係だけが開いて直せる。保管する期限を決める'],
};
const scope = measurement('評議会から港全体の決まりが届きました。持ち歩く道具や渡し舟だけの帳面は、実際にどう扱えばよいか、三枚の紙をそれぞれ開こう。',
 [['scope','開く紙',Object.fromEntries(Object.entries(policy).map(([key,[label]])=>[key,label]))]],
 ({scope})=>[['その紙に書かれた約束',policy[scope][1]]],Object.keys(policy).map(scope=>({scope})));

const exception = measurement('祭りの日だけ、応援の係が渡し舟の帳面を必要とします。許す人と期間を変えて、祭りの翌日にも帳面が開けるか試そう。',
 [['permit','応援の係に渡す許し',{none:'応援の係には渡さない',indefinite:'いつまでも開けるようにする',deadline:'祭り当日だけ開けるようにする'}],
  ['day','応援の係が知りたい日',{festival:'祭りの日',after:'祭りの翌日'}]],
 ({permit,day})=>[
  ['応援の係が帳面を開けるか',permit==='none'||(permit==='deadline'&&day==='after')?'開けない':'開ける'],
  ['次に見直すこと',permit==='deadline'?'祭りの後に期限と担当を確かめる':permit==='indefinite'?'いつ必要なくなるかが書いていない':'祭りの日の助け方を考える'],
 ],[{permit:'none',day:'festival'},{permit:'indefinite',day:'after'},{permit:'deadline',day:'festival'},{permit:'deadline',day:'after'}]);

export const harborCouncilOperations = {
 'workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals':changingConditions([dependencies,safeguard]),
 'workshop-distinguish-governance-management-and-controls-at-the-harbor-council':changingConditions([duties,report]),
 'workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence':changingConditions([authorize,accessible]),
 'workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy':changingConditions([scope,exception]),
};
