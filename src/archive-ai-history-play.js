import { changingConditions, measurement } from './workshop-measurements.js';
import { sharedLoans } from './archive-ai-history.js';

const notebooks={
 plan:['書庫の道具を持ち寄る相談の控え','今年の相談では仕掛けが動いたか、まだ調べていない'],
 picking:['部品を決まりから選ぶ台の控え','係が書いた決まりで選んだ部品と、その理由を同じ控えにする'],
 portraits:['町の絵を種類ごとに分けた控え','前に見た絵と違う絵でも正しく分けられたか、試した枚数を見る'],
 language:['二つの土地の言葉で同じ手紙を作った控え','言葉を移した仕掛けで試したことと、新しく案内を書かせる時に見ることを分ける'],
};
const books=measurement('四冊の記録が届きました。相談した計画と、実際にどの仕事を試したかを分けて、展示に並べよう。',
 [['book','読む記録',Object.fromEntries(Object.entries(notebooks).map(([key,[label]])=>[key,label]))]],
 ({book})=>[['この記録で見られること',notebooks[book][1]]],Object.keys(notebooks).map(book=>({book})));
const rules=measurement('小さな棚には幅2までの品しか置けません。印がない品は、どの棚に置けるか決めていません。品の札を台に載せて返事を比べよう。',
 [['piece','置く品',{known:'幅1の細い灯',wide:'幅3の横長の灯',unsure:'幅が書いていない灯'}]],
 ({piece})=>{
  const width={known:1,wide:3,unsure:null}[piece];
  return [['台が読んだ幅',width??'幅の印がない'],['台が出した答え',width===null?'選ばずに係へ戻す':width<=2?'小さな棚へ置く':'大きな棚へ置く']];
 },[{piece:'known'},{piece:'wide'},{piece:'unsure'}]);
const recommend=measurement('山の地図を借りた六人に、次の巻物を勧めたいんです。全体で人気の本と、その六人がよく一緒に借りた本を比べよう。',
 [['scope','数える人',{all:'書庫を使った人みんな',trail:'山の地図を借りた六人'}]],
 ({scope})=>{
  const key=scope==='all'?'readers':'withTrail';
  const ranking=sharedLoans.toSorted((a,b)=>b[key]-a[key]);
  return [...ranking.map(entry=>[entry.name,entry[key]+'人']),['先頭に来た巻物',ranking[0].name]];
 },[{scope:'all'},{scope:'trail'}]);
const paintings={
 known:[['山','山'],['町','町'],['川','川'],['山','山']],
 novel:[['山','山'],['町','町'],['川','山'],['山','山']],
 dusk:[['町','川'],['川','川'],['山','山'],['川','町']],
};
const recognition=measurement('町の絵を分ける仕掛けを使います。練習で使った絵、新しい絵、夕暮れの絵の束を渡して、別の種類に置いた数を調べよう。',
 [['deck','試す絵の束',{known:'練習に使った絵',novel:'初めて渡す昼の絵',dusk:'初めて渡す夕暮れの絵'}]],
 ({deck})=>{
  const errors=paintings[deck].filter(([correct,output])=>correct!==output);
  return [['照らし合わせた絵',paintings[deck].length+'枚'],['別の棚に置いた絵',errors.length+'枚'],
   ['取り違えた札',errors.map(([correct,output])=>correct+'の絵 → '+output+'の棚').join('、')||'なし']];
 },[{deck:'known'},{deck:'novel'},{deck:'dusk'}]);
const suggestions={
 clean:['東門','昼の鐘'],pretty:['東門','夕べの鐘'],wrong:['西門','昼の鐘'],
};
const drafts=measurement('元の舟の控えには「東門、昼の鐘」と書いてあります。同じ読みやすさの三つの下書きで、門と時刻が元の控えに合うか見よう。',
 [['draft','用意された下書き',{clean:'「昼の鐘に東門へお集まりください」',pretty:'「夕べの鐘に東門へお越しください」',wrong:'「昼の鐘に西門へお越しください」'}]],
 ({draft})=>{
  const [gate,time]=suggestions[draft];
  return [['門',gate==='東門'?'控えと合う':'西門と書いてあり、控えと違う'],['時刻',time==='昼の鐘'?'控えと合う':'夕べの鐘と書いてあり、控えと違う']];
 },[{draft:'clean'},{draft:'pretty'},{draft:'wrong'}]);
const workers={
 human:['板番が一枚ずつ案内を書く','期日の違いを調べながら下書きを作る','筆を取った係が掲示前に控えと照らす'],
 help:['台が下書きし、板番が控えを照らす','最初の文を作る仕事は台に渡る','板番が門と時刻を確かめ、違ったら直す'],
 rush:['台が出した文をそのまま掲示する','台に下書きを任せる','控えと違う門や時刻が、そのまま掲示に出るかもしれない'],
};
const work=measurement('舟の案内を出す仕事を考えます。誰が下書きして、誰が掲示前に元の控えを読むか、三つのやり方を比べよう。',
 [['plan','窓口の決まり',Object.fromEntries(Object.entries(workers).map(([key,[label]])=>[key,label]))]],
 ({plan})=>[['下書き',workers[plan][1]],['掲示の前',workers[plan][2]]],Object.keys(workers).map(plan=>({plan})));

export const archiveAiHistoryPlay={
 'archive-ai-history':changingConditions([books,rules,recommend,recognition,drafts,work]),
};
