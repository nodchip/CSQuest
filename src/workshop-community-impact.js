import {changingConditions,measurement} from './workshop-measurements.js';

const maintain=measurement('遠い集落へ、門が閉まった知らせを届けます。手元の道具か中央の道具かを選び、同じひと月でどこに材料と力が要るか、通信が切れた日に何が届くか調べよう。',
 [['place','案内を作る所',{local:'各集落の道具で案内を作る',central:'広場の台でまとめて案内を作る'}],
  ['link','集落へのつながり',{yes:'最新の知らせを受け取れる',no:'知らせを運ぶ便が止まる'}],
  ['paper','分かれ道の備え',{none:'紙の控えを置かない',board:'確認した時刻と道を書いた紙を係が替える'}]],({place,link,paper})=>{
  const latest=link==='yes',physical=paper==='board';
  return [['ひと月で交換する道具',place==='local'?'古い道具を三つ替える':'広場の台の部品を一つ替える'],
   ['力を主に使う所',place==='local'?'集落の道具':'広場の台と知らせを送る仕掛け'],
   ['集落に届いた道案内',latest?'いまの案内が届いた':physical?'係が確かめた時刻と道を紙で読める':
    place==='local'?'前にとっておいた案内だけ読める':'案内は届かなかった'],
   ['誰が手入れをするか',physical?'分かれ道の紙を替える係も必要':'台や知らせの手入れをする係']];
 },[{place:'local',link:'yes',paper:'none'},{place:'local',link:'no',paper:'none'},
    {place:'central',link:'no',paper:'none'},{place:'central',link:'no',paper:'board'}]);

const burdens=measurement('讃えられた案内でも、別の村で同じように使えるかは分かりません。誰が道を調べたか控える場合と、道だけを知らせる場合で、誰が何を抱えるか確かめよう。',
 [['village','案内を届ける所',{linked:'便の多い町',sparse:'便の少ない集落'}],
  ['records','道を調べた人の控え',{full:'印と歩いた道を保管',minimum:'調べた人を控えず、門と時刻だけ記す'}]],({village,records})=>[
  ['道が通れるか知るために使ったもの','門と、いつ確かめたか'],
  ['控えを開く係が読めるもの',records==='full'?'誰がどの道を調べたか分かる':'人を示す印や歩いた道はない'],
  ['別に調べたい負担',village==='sparse'?'分かれ道の紙を替えに行く係の時間':'便を送り直す係の時間']
 ],[{village:'linked',records:'full'},{village:'linked',records:'minimum'},{village:'sparse',records:'minimum'}]);

const plans={
 story:{name:'橋の中を歩く仕掛け',needed:['頭と手の動き']},
 overlay:{name:'机の図に橋を重ねる仕掛け',needed:['机の目印の位置']},
 move:{name:'手で部品を動かす仕掛け',needed:['机の目印の位置','手の動き']}
};
const needed=measurement('橋の見本を三つ作ります。道に沿って進む見本、机の上に浮かぶ見本、部品を動かす見本で、何を仕掛けに渡す必要があるか違いを試そう。',
 [['view','使う見本',Object.fromEntries(Object.entries(plans).map(([key,{name}])=>[key,name]))],
  ['supply','もらう情報',{fixed:'棚の控えだけ渡す',enough:'この見本に必要な情報だけ渡す',all:'部屋にいる人の姿や声も全部渡す'}]],({view,supply})=>{
  const good=supply!=='fixed',extra=supply==='all';
  return [['計画した仕事に要るもの',plans[view].needed.join('、')],
   ['橋の見本が使えたか',good?'頼まれた通りに動いた':'必要な動きを受け取れなかった'],
   ['道具に余分に渡ったもの',extra?'周りにいる人の姿や声':good?'この見本に要る分だけ':'この条件では必要な情報が足りない']];
 },[{view:'story',supply:'fixed'},{view:'story',supply:'enough'},{view:'overlay',supply:'enough'},
    {view:'move',supply:'enough'},{view:'move',supply:'all'}]);

const stopCapture=measurement('展示をやめたあとまで人の姿が記録されると困ります。終了時に道具を止め、前の控えもどう扱うかを比べよう。橋を紙で見る場合も試せます。',
 [['plan','展示を見る人が選んだこと',{live:'道具をつけたまま席を離れる',stop:'道具を止め、案内係が今の控えを片付ける',paper:'道具の代わりに紙で橋の位置と名前を読む'}]],({plan})=>[
  ['席を離れた後に新しく記録した場面',plan==='live'?2:0],
  ['部屋にいた人の前の控え',plan==='live'?'控えが残る':plan==='stop'?'前の控えを片付けた':'紙では姿を記録しない'],
  ['橋を見る手がかり',plan==='paper'?'紙に橋の場所が書いてある':'道具を付けてから見られる']
 ],[{plan:'live'},{plan:'stop'},{plan:'paper'}]);

const files={clinic:'「申し込みの札を読み上げで使えなかった」という記録',market:'「よく似た人の印を見て門番が止めた」という記録'};
const twoCases=measurement('広場に、別々の困りごとの記録が届きました。何ができなくなったのか、どこまでの出来事を見たか、記録を開いて比べよう。',
 [['account','どちらの記録を開くか',files],['scope','今回の記録から考える範囲',{local:'記録にある窓口で起きたこと',broad:'どの地域でも同じことが起きると考える'}]],({account,scope})=>[
  ['この記録にあった困りごと',account==='clinic'?'本人の道具で申し込みを終えられず、別の人に頼んだ':'印が合わない旅人が誤って呼び止められた'],
  ['ほかの土地について分かったか',scope==='broad'?'この記録には、ほかの土地での試行結果がない':'この窓口の出来事を控えた']
 ],[{account:'clinic',scope:'local'},{account:'market',scope:'local'},{account:'market',scope:'broad'}]);

const addressCases=measurement('札を使えなかった人と、取り違えられて止められた人がいました。それぞれ何を直し、どんな状態からやり直せるか、対策の札を二つの窓口で試そう。',
 [['account','再び窓口を使った人',files],
  ['change','工房が直したこと',{labels:'読む順、札の名前、押し方を整える',check:'止める前に別の証拠を調べ、本人から訂正を受ける',color:'札の色だけ替える'}]],({account,change})=>{
  const fixed=account==='clinic'?change==='labels':change==='check';
  return [['起きたこと',fixed?(account==='clinic'?'読み上げの道具で本人が申し込めた':'別の控えで人違いが分かり、門番が訂正した'):
   (account==='clinic'?'先へ進む札が本人の道具で分からない':'見た印だけで本人を取り違えた')],
   ['残した控え',fixed?'本人が試した結果と、困った時の相談先を残す':'その人の困りごとを別に直す必要がある']];
 },[{account:'clinic',change:'labels'},{account:'market',change:'labels'},{account:'market',change:'check'},
    {account:'clinic',change:'color'}]);

export const workshopCommunityImpact={
 'workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information':changingConditions([maintain,burdens]),
 'workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs':changingConditions([needed,stopCapture]),
 'workshop-compare-two-recent-documented-cases-of-exclusion-in-design':changingConditions([twoCases,addressCases]),
};
