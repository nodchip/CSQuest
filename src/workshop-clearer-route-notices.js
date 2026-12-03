import {changingConditions,measurement} from './workshop-measurements.js';

const routeControls={drag:'札を引いてよける',button:'押すと切り替わる札',key:'決定の印でも切り替わる札'};
const useOneHand=measurement('荷を持った旅人と、指示の印で選ぶ旅人が来ました。道を開く方法を替えて、同じ門の知らせを見られるか試そう。',
  [['person','道を探す人',{carry:'片手に荷を持つ旅人',keys:'決定の印を使う旅人'}],['control','道を開くときに使う札',routeControls]],({person,control})=>{
    const reads=person==='carry'?control!=='drag':control==='key';
    return [['旅人が確認できたこと',reads?'西門は閉じている。東門へ回る':'札を開けなかった'],['道を選んだ回数',reads?1:0]];
  },[{person:'carry',control:'drag'},{person:'carry',control:'button'},
    {person:'keys',control:'button'},{person:'keys',control:'key'}]);
const response=measurement('案内を開いた時に色だけが変わる場合と、使える道の名が出る場合で、次にどこへ行けるか見よう。前の札に戻ることも試す。',
  [['out','書いてあること',{color:'札の色の変化だけ',text:'今の門の名前、通れるか、回る先'}],
   ['next','次にすること',{check:'通れるか読む',back:'前の札へ戻る'}]],({out,next})=>{
    const seen=out==='text';
    return [['次に分かったこと',next==='back'?seen?'前に見ていた門へ戻った':'選ぶ前の門が分からない':
      seen?'西門は閉まっている。東門へ回る':'変わったことは分かるが、行き先が書かれていない']];
  },[{out:'color',next:'check'},{out:'text',next:'check'},{out:'text',next:'back'}]);

const memory=measurement('旅の水晶に案内を映します。初めて開くところで便が届かないときと、昨日の案内が残っているときとで、何が見えるか確かめよう。',
  [['connection','便の届き方',{none:'この場所に今の便が届かない',now:'係からの便が届いている'}],
   ['seen','水晶に控えがあるか',{first:'案内は初めて開く',back:'昨日の控えが手元にある'}]],({connection,seen})=>{
    return [['水晶に出る案内',connection==='now'?'今の閉鎖と回る先':seen==='back'?'昨日の控えと、確認した時刻':'まだ案内を受け取っていない'],
      ['次に見るもの',connection==='now'?'手元の案内':'いま通れる道は入口の掲示で確かめる']];
  },[{connection:'none',seen:'first'},{connection:'none',seen:'back'},{connection:'now',seen:'back'}]);
const surfaces=measurement('横に長い広間の案内と、手元の小さな水晶を使います。最初に分かることをそろえ、残りの絵をどこに置くか試そう。',
  [['tool','どの道具で読むか',{small:'手元の水晶',large:'広間の案内板'}],
   ['layout','札の並び',{map:'地図のあとで閉鎖を知らせる',text:'閉鎖、回る先、地図の順を保つ'}]],({tool,layout})=>{
    const onSmall=tool==='small';
    return [['最初に読める情報',layout==='map'?'道の地図':'西門は閉鎖。東門へ。'],
      ['地図を置く場所',onSmall?'文章のあとへ送れる':'案内の横に置ける']];
  },[{tool:'small',layout:'map'},{tool:'small',layout:'text'},{tool:'large',layout:'text'}]);

const plans={custom:{price:10,needsDevice:true,tracking:true},paper:{price:7,needsDevice:false,tracking:false},clerk:{price:5,needsDevice:false,tracking:false}};
const budget=measurement('案内を出すための予算が十枚から七枚になりました。どの案なら用意できるか、必要な道具や、旅人の記録を預かるかも確かめよう。',
  [['budget','使える札の数',{ten:'十枚',seven:'七枚'}],
   ['plan','選んだ案内',{custom:'旅人ごとに水晶へ知らせる',paper:'入口の掲示と持ち帰る紙',clerk:'案内係を置く'}]],({budget,plan})=>{
    const p=plans[plan];
    return [['予算で足りるか',p.price<=(budget==='ten'?10:7)?'間に合う':'不足する'],['案内が読める人',p.needsDevice?'水晶を登録した人':'水晶がなくても読める'],
      ['旅人の個別の記録',p.tracking?'登録と閲覧の控えを残す':'個別の控えは要らない']];
  },[{budget:'ten',plan:'custom'},{budget:'seven',plan:'custom'},{budget:'seven',plan:'paper'},{budget:'seven',plan:'clerk'}]);
const fresh=measurement('道が今日の夕方に閉まりました。週に二度しか更新しない紙と、今日の当番が直す知らせで、いま使える道が伝わるか確かめる。',
  [['plan','使う案内',{paper:'入口の掲示と紙',clerk:'案内係だけ'}],
   ['shift','当番が来られる時期',{rare:'週に二度、昼だけ',often:'閉鎖の知らせを受けた当日'}]],({plan,shift})=>{
    const current=shift==='often';
    return [['夕方に来た旅人が知ること',current?'いまの閉鎖と回る先':plan==='paper'?'紙は古いので、時刻と別の確認先を添える':'夕方は案内を聞けない'],
      ['道を知らせるために要らないもの','旅人がどこを歩いたかの控え']];
  },[{plan:'paper',shift:'rare'},{plan:'clerk',shift:'rare'},{plan:'paper',shift:'often'}]);

const layouts={one:'表示と帳面が一つになった台',split:'同じ帳面を、二つの表示が読む仕掛け'};
const rework=measurement('広間の案内板と手元の水晶が、同じ灯りを知らせます。初めに作る仕事と、あとで見た目を直す仕事をまとめて比べよう。',
  [['design','灯りの知らせを作る形',layouts],['edits','あとで見た目を直す回数',{0:'直す予定なし',1:'一度直す',3:'三度直す'}]],({design,edits})=>{
    const base=design==='one'?2:5,change=design==='one'?4:1;
    return [['はじめの仕事の量',base],['直す仕事を合わせた量',base+change*Number(edits)]];
  },[{design:'one',edits:'0'},{design:'one',edits:'3'},{design:'split',edits:'3'},{design:'split',edits:'0'}]);
const views=measurement('水晶から東門の灯りを消しました。手元の表示だけ直したときと、二つの表示が使う帳面を直したときで、広間にも伝わるか確かめよう。',
  [['choice','書き直すところ',{page:'水晶に映った文だけ',record:'東門の灯りを記した帳面',appearance:'広間の置き方だけ'}]],({choice})=>{
    const small=choice==='page'||choice==='record',large=choice==='record';
    return [['水晶の知らせ',small?'東門は消えた':'東門は点いている'],['広間の知らせ',large?'東門は消えた':'東門は点いている'],
      ['二つとも同じ帳面を使うか',choice==='page'?'水晶の文だけが違う':'帳面は共通']];
  },[{choice:'page'},{choice:'record'},{choice:'appearance'}]);

export const workshopClearerRouteNotices={
  'workshop-make-a-notice-usable-with-one-action-and-clear-feedback':changingConditions([useOneHand,response]),
  'workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal':changingConditions([memory,surfaces]),
  'workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice':changingConditions([budget,fresh]),
  'workshop-choose-an-architecture-for-two-views-of-a-lantern-register':changingConditions([rework,views]),
};
