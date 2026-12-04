import {after,before,left,numbers,right} from './workshop-grammar-repair.js';
import {lists,parse} from './workshop-broken-scrolls.js';
import {predictTrace} from './workshop-ll-table.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const cases={one:['num'],two:['num','-','num'],three:['num','-','num','-','num'],broken:['num','-']};
const itemLabels={one:'数を一つだけ書いた巻物',two:'二つの数を引く巻物',three:'三つの数を順に引く巻物',broken:'最後の数が書かれていない巻物'};
const text=key=>cases[key].map(token=>token==='num'?'数':'引く').join('・');
const build=measurement('巻物には数が一つだけのものと、後ろの数を引いていくものがあります。最初の数だけを許す決まりと、数の後に引く組を足せる決まりを試そう。',
 [['rule','巻物の決まり',{single:'数を一つだけ置く',several:'数を一つ置き、後ろに引く組を足せる'}],
  ['scroll','通す巻物',itemLabels]],
 ({rule,scroll})=>{
  const canRead=rule==='single'?cases[scroll].length===1:predictTrace(after,'E',cases[scroll]).ok;
  return [['巻物にある印',text(scroll)],['読み取り',canRead?'最後まで読めた':'途中で止まった']];
 },[{rule:'single',scroll:'one'},{rule:'single',scroll:'two'},{rule:'several',scroll:'two'},{rule:'several',scroll:'three'}]);
const progress=measurement('古い道具は、数を読む前に同じ仕事へ戻ろうとして、先に進むか迷います。先に数を読む決まりに替え、引く数がある巻物と、数が欠けた巻物を通そう。',
 [['rule','道具に渡す決まり',{old:'同じ仕事へ先に戻る',new:'先に最初の数を読む'}],
  ['scroll','通す巻物',{three:itemLabels.three,broken:itemLabels.broken}]],
 ({rule,scroll})=>{
  const input=cases[scroll],trial=predictTrace(rule==='old'?before:after,'E',input);
  return [['巻物にある印',text(scroll)],
   ['読み取り',trial.ok?'最後まで読めた':rule==='old'?'最初の数の手前で進み方が分かれた':'引く相手の数がない'],
   ['止まるまでに読んだ印',trial.rows.filter(row=>row.at(-1).includes('照合')).length+'個']];
 },[{rule:'old',scroll:'three'},{rule:'new',scroll:'three'},{rule:'new',scroll:'broken'}]);
const calculate=measurement('巻物の並びは「8から3を引いて2を引く」です。右から先に組む場合と、左の答えから次の数を引く場合、最後に残る数を比べよう。',
 [['work','先にまとめる所',{left:'8から3を引くところ',right:'3から2を引くところ'}]],
 ({work})=>[['始めに出る答え',work==='left'?numbers[0]-numbers[1]:numbers[1]-numbers[2]],
  ['最後に残る数',work==='left'?left(numbers):right(numbers)]],
 [{work:'left'},{work:'right'}]);

const scrollLabels={missingNumber:'水の数が抜けた巻物',missingEnd:'水と風の間の区切りがない巻物',unfinished:'最後の区切りも次の行もない巻物'};
const listLabel=content=>content.map(piece=>piece.replaceAll('=','＝').replaceAll(';','区切りの印')).join('／')||'なし';
const readings=({scroll,policy})=>{
 const {accepted,discarded,diagnostics}=parse(lists[scroll],policy);
 return [['残った指示',listLabel(accepted)],['外した札',listLabel(discarded)],['元の巻物への知らせ',listLabel(diagnostics)]];
};
const skip=measurement('水の札が欠けた巻物を読み取ります。決まりに合わなくなったら、次の区切りまで札をよけます。水の数がない場合と、区切りがない場合で、風の指示がどうなるか見よう。',
 [['scroll','通す巻物',{missingNumber:scrollLabels.missingNumber,missingEnd:scrollLabels.missingEnd}]],
 ({scroll})=>readings({scroll,policy:'panic'}),
 [{scroll:'missingNumber'},{scroll:'missingEnd'}]);
const policyLabels={stop:'そこで止める',panic:'次の区切りまでよける',insert:'次の行があれば区切りだけ仮に足す'};
const recover=measurement('次は、水と風の間に区切りがない巻物を使います。その場所で止める、次の区切りまで札をよける、次の指示の前に区切りだけ仮に足す。三通りで風や土の指示がどこまで残るか比べよう。',
 [['policy','読み取り方',policyLabels]],
 ({policy})=>readings({scroll:'missingEnd',policy}),
 [{policy:'stop'},{policy:'panic'},{policy:'insert'}]);
const report=measurement('直して読めたことと、書き手にまだ確かめたいことを別々に控えます。区切りだけ足せる巻物のほか、数が抜けた巻物と、最後の区切りが見つからない巻物も試そう。',
 [['scroll','通す巻物',{missingEnd:scrollLabels.missingEnd,missingNumber:scrollLabels.missingNumber,unfinished:scrollLabels.unfinished}]],
 ({scroll})=>readings({scroll,policy:'insert'}),
 [{scroll:'missingEnd'},{scroll:'missingNumber'},{scroll:'unfinished'}]);

export const workshopScrollRepairPlay={
 'workshop-grammar-repair':changingConditions([build,progress,calculate]),
 'workshop-broken-scrolls':changingConditions([skip,recover,report]),
};
