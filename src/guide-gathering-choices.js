import {changingConditions,measurement} from './workshop-measurements.js';

const worries={
 room:['静かな話を広場で聞かれたくない','戸を閉められる相談机'],
 choose:['誰に頼むかを自分で選びたい','相談する係を本人が選べる札'],
 purpose:['荷物を頼んだ住所を店の知らせに使われたくない','住所を預かった仕事だけに使う決まり'],
};
const wants=measurement('町の集まりについて三人から話を聞きました。静かに話したい人、相談相手を選びたい人、住所を別の仕事に使われたくない人に、どんな備えができるか試そう。',
 [['person','話を聞いた旅人',Object.fromEntries(Object.entries(worries).map(([key,[line]])=>[key,line]))],
  ['help','町に用意すること',Object.fromEntries(Object.entries(worries).map(([key,[,help]])=>[key,help]))]],({person,help})=>[
   ['本人が頼んだこと',worries[person][0]],
   ['今回の備えでどうなったか',person===help?'頼まれたことを守れた':'本人が頼んだことは、今回の備えだけでは守れない'],
 ],[{person:'room',help:'room'},{person:'choose',help:'choose'},{person:'purpose',help:'purpose'}]);

const address=measurement('配達係、広場の掲示係、手当ての係が滞在先をたずねています。頼まれた仕事はどれか、滞在先が必要か、誰に知らせるかを別々に見よう。',
 [['role','滞在先をたずねた人',{delivery:'本人から頼まれた配達係',board:'人が泊まる場所を掲示したい係',
   care:'本人が手当てを頼んだ係'}],
  ['policy','窓口が伝える範囲',{all:'たずねた係には滞在先を渡す',need:'頼まれた仕事と渡す相手を確かめる'}]],({role,policy})=>{
   const agreed=role!=='board', disclosed=agreed||policy==='all';
   return [['滞在先が届いたか',disclosed?'たずねた係に届いた':'本人が頼んでいない掲示には渡さない'],
    ['本人の話と合ったか',agreed?'頼んだ手助けに必要な滞在先だった':disclosed?'頼んでいない掲示へ滞在先が広がった':
      '滞在先を知らせず、広場にいる係は名前も読まない']];
 },[{role:'delivery',policy:'need'},{role:'care',policy:'need'},{role:'board',policy:'all'},{role:'board',policy:'need'}]);

const villages=measurement('川辺の家は目印を出すと世話を頼めます。丘では係にだけ伝えます。川辺にも目印を広場に掲げたくない人がいるので、いつもの慣習と本人の今回の希望を比べよう。',
 [['place','手助けを頼んだ家',{river:'広場への掲示は希望しない川辺の家',hill:'係だけに知らせたい丘の家'}],
  ['plan','頼みの渡し方',{custom:'いつものやり方で知らせる',ask:'今回の希望を聞いて係だけに知らせる'}]],({place,plan})=>[
   ['誰が手助けを知ったか',place==='river'&&plan==='custom'?'通りかかった旅人も掲示を見られた':'手助けをする係だけが知った'],
   ['手助けを頼めたか','必要な道具を持つ当番につながった'],
 ],[{place:'river',plan:'custom'},{place:'river',plan:'ask'},{place:'hill',plan:'ask'}]);

const affairs=measurement('町の守り札には、家での話をむやみに聞かない約束と、係が預かった名前を扱う約束があります。どちらが今の相談に関わるか帳面を開こう。',
 [['scene','案内所への相談',{home:'家で話したことが壁の外に聞こえる',record:'名簿の名前が違うので直してほしい'}],
  ['book','係に渡す約束',{home:'家や便りをむやみに見聞きしない約束',record:'預かった名前の使い道と訂正の約束'}]],({scene,book})=>[
   ['窓口の返事',scene===book?(scene==='home'?'家での話を聞かれないようにする':'本人と照らして名簿を直し、扱う係を示す'):
    '渡した約束だけでは、今回の頼みの返事が決まらない'],
 ],[{scene:'home',book:'home'},{scene:'record',book:'home'},{scene:'record',book:'record'}]);

const gathering=measurement('広場は40人まで入れます。入口で数だけ数える案と、名前も預かる案を、満員の時と空きがある時に試そう。',
 [['queue','入口を訪れた人',{empty:'広場に32人。次に3人来る',full:'広場に39人。次に3人来る'}],
  ['record','入口で係が残すもの',{names:'入った人の名前と入った人数',count:'入った人数だけ'}]],({queue,record})=>{
   const occupied=queue==='empty'?32:39, admitted=Math.min(40-occupied,3);
   return [['入口を通れた人',admitted+'人'],['外で待つ人',(3-admitted)+'人'],
    ['入るために本人が渡すもの',record==='names'?'名前を聞かれ、広場に来たことが残る':'名前を名乗らずに入れた']];
 },[{queue:'empty',record:'names'},{queue:'empty',record:'count'},{queue:'full',record:'count'}]);

const aid=measurement('入口で人数を数える係と、具合が悪い人の相談を聞く係は別です。どんな名前や連絡先を、誰にだけ伝えるか試して、どちらの仕事も続けよう。',
 [['choice','相談を聞く場所',{entrance:'入口で誰からも先に名前と相談を聞く',desk:'相談したい人だけ手当ての机に来る'}],
  ['visitor','広場へ来た人',{join:'集まりを見に来た旅人',help:'具合が悪くて手当てを頼む旅人'}]],({choice,visitor})=>[
   ['入口で聞かれたこと',choice==='entrance'?'並んだ人みんなに名前と事情を聞いた':'広場に入る人の数だけを数えた'],
   ['手当ての相談',visitor==='join'?'相談せずに集まりに参加した':choice==='desk'?
     '事情は手当ての係にだけ話せた':'入口にいる旅人にも事情が聞こえた'],
 ],[{choice:'entrance',visitor:'help'},{choice:'desk',visitor:'help'},{choice:'desk',visitor:'join'}]);

export const guideGatheringChoices={
 'guide-privacy-context':changingConditions([wants,address,villages,affairs,gathering,aid]),
};
