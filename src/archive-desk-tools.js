import {changingConditions,measurement} from './workshop-measurements.js';

const parts={
 motor:'数を動かす部品だけ',
 desk:'数を動かす部品、札を入れる口と結果を読む板',
 complete:'札と読む板、控えをしまう棚、仕事の決まりもそろえる',
};
const machine=measurement('一人の机で荷の数を足せる道具を組み立てます。数を動かす部品のほかに、札を受け取る所、答えを読む板、結果の控えを置く所が必要です。',
 [['parts','机に取り付けるもの',parts]],({parts})=>[
   ['荷が2箱と3箱の時に読める答え',parts==='motor'?'札の数を入れたり答えを見たりできない':'5箱'],
   ['家に帰ったあと読める控え',parts==='complete'?'同じ手順で数えた5箱が控えに残る':'使った結果を預ける棚がない'],
 ],Object.keys(parts).map(parts=>({parts})));

const household=measurement('町の大きな帳面を開くには順番を待ちます。机で自分の帳面を開くようにすると、数字を直す時と、控えを失くした時の手間がどう変わるか比べよう。',
 [['where','数を直す所',{room:'町の共用の部屋',desk:'係の机'}],
  ['backup','もう一冊の控え',{none:'係の机にある一冊だけ',copy:'時刻を書いた写しを棚に置く'}]],({where,backup})=>[
   ['数を直す時',where==='room'?'当番の順番を待つ':'机で今の数をすぐ直せる'],
   ['帳面が見つからない時',backup==='copy'?'何時までの数か分かる写しを読める':'控えは読み直せない'],
 ],[{where:'room',backup:'none'},{where:'desk',backup:'none'},{where:'desk',backup:'copy'}]);

const display=measurement('工房の試作台と、旅人にも貸した台には、どちらも絵の札を選ぶ仕掛けがあります。同じことができるか、読んだ場所と使う人を替えてみよう。',
 [['edition','展示する台',{early:'工房で試作した台',shared:'窓口にも渡した台'}],
  ['visitor','文を開く人',{maker:'作った職人',guest:'展覧会に来た旅人'}]],({edition,visitor})=>{
   const available=edition==='shared'||visitor==='maker';
   return [['札を選んだ結果',available?'選んだ案内の文が読めた':'試作は工房でしか使えず、旅人の席に届いていない'],
    ['展示に付ける記録',edition==='early'?'この仕掛けを試した場所':'窓口でも用意できた部品と貸し出した記録']];
 },[{edition:'early',visitor:'maker'},{edition:'early',visitor:'guest'},{edition:'shared',visitor:'guest'}]);

const motion=measurement('掲示を選ぶと、地図か帳面のどちらかが開きます。二つの道具へ同じ「開く」の札を渡す場合と、先に行う仕事を順に並べる場合を動かそう。',
 [['rule','紙に書く進め方',{steps:'地図を開く、帳面を開く、の順に並べる',objects:'選んだ道具が、それぞれ「開く」の札を受ける'}],
  ['choice','見たい道具',{map:'地図',ledger:'帳面'}]],({rule,choice})=>{
   const opened=rule==='steps'?['地図','帳面']:[choice==='map'?'地図':'帳面'];
   return [['開いたもの',opened.join('、')],['どこで開く物が決まったか',rule==='steps'?'最初から並べた仕事の順':'受け取った道具の種類']];
 },[{rule:'steps',choice:'map'},{rule:'objects',choice:'map'},{rule:'objects',choice:'ledger'}]);

const count=measurement('棚の計算部品を二倍にした台があります。答えを出すまでに掛かる時間には、数を動かす時間と、結果の紙が届くまで待つ時間があります。どこまで変わるか確かめよう。',
 [['device','台の部品',{old:'以前と同じ数',new:'数を動かす部品を二倍に使う'}],
  ['work','終わるまでに掛かる仕事',{calc:'計算だけ',paper:'計算し、紙が届くまで待つ'}]],({device,work})=>{
   const elapsed=(device==='new'?4:8)+(work==='paper'?6:0);
   return [['仕事を終えるまで',elapsed+'刻'],
    ['今回確かめていないこと','部品の費用や、灯りに使う力']];
 },[{device:'old',work:'calc'},{device:'new',work:'calc'},{device:'old',work:'paper'},{device:'new',work:'paper'}]);

const date=measurement('この国では、年の数を「99」のように最後の二桁だけ書く古い帳面があります。100年を迎えた時、新しい札を古い札の後に並べられるよう、書き方と読み方を替えよう。',
 [['record','年の数の書き方',{short:'99と00だけを控える',full:'99年と100年の年全体を控える'}],
  ['reader','受け取った帳面の扱い',{number:'数字の小さい年を先に読む',string:'先に書いた順をそのまま信じる'}]],({record,reader})=>{
  const years=record==='short'?[99,0]:[99,100];
  const result=reader==='number'?[...years].sort((a,b)=>a-b):years;
  return [['台帳で先に出た年',result[0]+'年'],
   ['借りた先で確かめること',record==='short'?'00が年の区切りを越えた年だと、別の帳面でも分かるか':
    '100年まで読めるか。書き戻した控えと日数の計算も試す']];
 },[{record:'short',reader:'number'},{record:'short',reader:'string'},{record:'full',reader:'number'}]);

export const archiveDeskTools={
 'archive-personal-computers':changingConditions([machine,household,display,motion,count,date]),
};
