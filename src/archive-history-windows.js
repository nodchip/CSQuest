import {changingConditions,measurement} from './workshop-measurements.js';

const lands={
 hall:['机の台で町の目録を開く地区','決まった店や書庫を探す'],
 trail:['持ち歩く箱で手紙を開ける地区','帰る途中にも短い返事を受け取る'],
 coin:['近くに銅貨を受け取る係がいる地区','別の村から来た銅貨を受け取る'],
};
const practices=measurement('離れた三つの土地で、同じような知らせの仕掛けが別の仕事に使われました。その土地で何があり、住民が何をしたかったか、展示の控えを開こう。',
 [['place','展示する土地',Object.fromEntries(Object.entries(lands).map(([key,[name]])=>[key,name]))]],({place})=>[
   ['その土地でできるようにしたこと',lands[place][1]],
   ['使えるようになる条件',{hall:'目録を届ける道と、家に置ける台',trail:'持ち歩く道具と、短い知らせが来る便',
    coin:'知らせを送る道と、銅貨を渡せる近くの係'}[place]],
 ],Object.keys(lands).map(place=>({place})));

const timeline=measurement('書庫の棚に、数を切り替える小さな部品、別の机でも使える指示の札、遠くの文書を開く札があります。それぞれが変えた仕事を実際に並べてみよう。',
 [['piece','三つの棚の展示物',{part:'小さな切り替えの部品',instructions:'別の台でも同じ読み方の指示札',documents:'離れた書庫の文書を指す札'}]],({piece})=>[
   ['変わったこと',{part:'火を使う部品から、小さな部品で信号を切り替えた',
     instructions:'同じ指示の札を大きさの違う台でも読んだ',
     documents:'共通の読み方で、別の書庫の文書に進んだ'}[piece]],
 ],[{piece:'part'},{piece:'instructions'},{piece:'documents'}]);

const proof=measurement('初めて試作したときの絵と、町の人が借り始めた頃の控えがあります。何ができたという記録か、一方の札だけで何を言えるか確かめよう。',
 [['evidence','展示に添える控え',{prototype:'試した職人が残した最初の絵',distribution:'窓口が残した貸し出し数、価格と部品の控え'}]],({evidence})=>[
   ['目の前の札で分かったこと',evidence==='prototype'?'試作で使えた仕事が分かった':'借りられた場所と当時の条件が分かった'],
   ['別に確かめたいこと',evidence==='prototype'?'同じ台を広く借りられたか':'初めて仕掛けを試した時の工夫'],
 ],[{evidence:'prototype'},{evidence:'distribution'}]);

const harm=measurement('古い工房の点検記録に、いつの間にか別の控えにも同じ印が現れた、と書かれています。観察したことと、先のことまで決めつけられるかを分けて読みましょう。',
 [['record','点検係から残った控え',{seen:'同じ印が別の二枚にもあったという記録',
  cause:'どんな台でも必ず同じことが起きるという推測',
  follow:'使う控えを分け、次の記録を点検した記録'}]],({record})=>[
   ['資料で確かめた範囲',{seen:'この場所では、別の二枚に同じ印があった',
     cause:'他の台や、この印をどう作ったかは資料に記されていない',
     follow:'必要な控えと異常のあった控えを分けたことが分かった'}[record]],
 ],[{record:'seen'},{record:'cause'},{record:'follow'}]);

const growth=measurement('一枚の板に載せられる小さな部品を年ごとに数えた札があります。部品の数と、道具を使う時に必要な銅貨を、同じ目盛りのつもりで扱うと困ります。記録を替えて数えよう。',
 [['record','同じ展示の二つの記録',{pieces:'一枚の板に載せられた部品の数',cost:'町で道具を使うのに要る銅貨'}]],({record})=>{
   const start=record==='pieces'?2:8, now=record==='pieces'?8:10;
   return [['はじめと今の数',start+'から'+now],
    ['この札から読めること',record==='pieces'?'板に載せた部品が4倍になった':'今の費用は以前の1.25倍だった'],
    ['今の札にないこと','仕事に使う時間や、将来も同じ割合で変わるか']];
 },[{record:'pieces'},{record:'cost'}]);

const people=measurement('書きものを手伝う新しい台が来ました。文を写す時間は短くなるようですが、返事の間違いを見直す仕事も増えそうです。両方の時間を並べてみよう。',
 [['tool','工房が使う台',{before:'前の書写台',new:'文の候補も出せる台'}],
  ['case','頼まれた仕事',{copies:'同じ書式で控えを書く仕事',puzzle:'間違えると旅人が迷う案内を書く仕事'}]],({tool,case:job})=>{
   const write=tool==='new'?2:5;
   const check=job==='copies'?1:tool==='new'?5:2;
   return [['文を作る時間',write+'刻'],['出来た文を見直す時間',check+'刻'],
    ['二つを終えるまで',write+check+'刻']];
 },[{tool:'before',case:'copies'},{tool:'new',case:'copies'},{tool:'new',case:'puzzle'},{tool:'before',case:'puzzle'}]);

const future=measurement('これからの書庫に、机で使う道具と遠くの工房の道具を置きます。昼の仕事はすぐ読めること、夜の集計は多くの札をまとめることが必要です。用途でどちらに頼むか決めよう。',
 [['task','書庫で行うこと',{local:'昼の窓口で札をその場で読む',group:'夜に各地の札をいっぺんに数える'}],
  ['place','使う場所',{desk:'書庫の机',remote:'遠くにある多くの計算机'}]],({task,place})=>[
   ['確かめたい条件',task==='local'?'いま開けて、その場で旅人に知らせられるか':'多くの札を扱え、送る便が止まった時に困らないか'],
   ['今回の使い方',task==='local'&&place==='desk'?'近くの窓口ですぐ読めた':
    task==='group'&&place==='remote'?'多くの札をまとめて数えられた':'今回の条件では別の場所でも試したい'],
 ],[{task:'local',place:'desk'},{task:'group',place:'desk'},{task:'group',place:'remote'}]);

export const archiveHistoryWindows={
 'archive-history-perspectives':changingConditions([practices,timeline,proof,harm,growth,people,future]),
};
