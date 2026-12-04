import { changingConditions, measurement } from './workshop-measurements.js';

const orders={
 original:['原本を開いて机の印を追う','元の帳面の状態が変わり得る。確認用の写しを用意する'],
 copy:['保護した原本と、印が合った写しを用意する','元の帳面を保管し、印が合う写しを調べる'],
 unsigned:['印を控えていない写しを用意する','元の帳面から作った写しか、あとで確かめられない'],
};
const preserve=measurement('昨夜、港の掲示板が止まりました。原本はあとで別の係も確かめます。調べるために開く帳面を選び、何が残るか見よう。',
 [['record','用意する帳面',Object.fromEntries(Object.entries(orders).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['後から確かめられること',orders[record][1]]],Object.keys(orders).map(record=>({record})));

const published=['掲示の係　鐘のあと12分で書き直し','舟の係　鐘のあと8分で板の灯が消えた','鐘の係　舟の時計は4分遅かった'];
const sources=measurement('舟の係と掲示の係で、止まったという時刻が違います。独立した鐘の控えまで広げて、どんな順番まで分かるか調べよう。',
 [['range','帳面を開く範囲',{one:'掲示の係だけ',two:'掲示の係と舟の係',three:'掲示、舟、鐘の三人'}]],
 ({range})=>{
  const count={one:1,two:2,three:3}[range];
  return [...published.slice(0,count).map((line,i)=>['帳面'+(i+1),line]),
   ['推測できること',['掲示を書き直した時刻だけがある','二件の関係は、時計のずれを確認するまで分からない',
    '鐘で時刻をそろえると同じ頃だが、原因までは分からない'][count-1]]];
 },[{range:'one'},{range:'two'},{range:'three'}]);

const records=[
 {sequence:200,time:'鐘から2分',actor:'板番',event:'掲示を開いた'},
 {sequence:201,time:'鐘から7分',actor:'戸番',event:'掲示を替えた'},
 {sequence:202,time:'鐘から11分',actor:'板番',event:'更新札を預けた'},
];
const fields=measurement('灯が消えた時に、誰が何をしたか後からたどれる帳面を作ります。時刻、係、旅人の私語のうち、どれがこの仕事に要るか比べよう。',
 [['detail','控えに残すもの',{time:'時刻と書いた順番',work:'時刻と順番、係と仕事の種類',talk:'時刻と順番、係と仕事、旅人の私語'}]],
 ({detail})=>records.map(({sequence,time,actor,event},i)=>['控え'+(i+1),
  [sequence,time,...(detail==='time'?[]:[actor,event]),...(detail==='talk'?['仕事と関係ない私語']:[])].join('・')]),
 [{detail:'time'},{detail:'work'},{detail:'talk'}]);
const loss=measurement('別の監督係に、番号と時刻を付けて控えを送ります。港で帳面がとぎれた時に、どちらの控えで抜けを見つけられるか試そう。',
 [['store','控えの置き場所',{same:'掲示の係が置く同じ棚',remote:'受け取るだけの別の棚'}],
  ['event','掲示の係に起きたこと',{all:'三件の控えが通った',gap:'真ん中の控えが通らなかった'}]],
 ({store,event})=>{
  const written=records.filter((_,index)=>event==='all'||index!==1);
  const found=written.slice(1).map((next,index)=>next.sequence-written[index].sequence-1).reduce((sum,value)=>sum+value,0);
  return [['届いた順',written.map(item=>item.sequence).join('、')],['番号の抜け',found+'件'],
   ['後から控えを守る係',store==='remote'?'別の係。掲示を変える人は読み返して書き換えられない':'掲示を変えたのと同じ係。独立した確認はできない']];
 },[{store:'same',event:'all'},{store:'remote',event:'all'},{store:'remote',event:'gap'}]);

const archive=[
 {name:'東の掲示の帳面',approved:true,lines:['09:01　案内を止める','09:12　舟の案内を再開する']},
 {name:'西の掲示の帳面',approved:true,lines:['09:14　案内の札を替える']},
 {name:'旅人の個人帳',approved:false,lines:[]},
];
const allowed=measurement('東と西の掲示係から、帳面の写しを調べる許可をもらいました。どの帳面まで読めるか、先に確かめましょう。',
 [['item','調べたい帳面',{east:'東の掲示の帳面',west:'西の掲示の帳面',other:'旅人の個人帳'}]],
 ({item})=>{
  const {approved,lines}=archive[{east:0,west:1,other:2}[item]];
  return approved? [['調べる許可','掲示係の帳面なので読める'],['読んだ行',lines.length+'行']]
   :[['調べる許可','調べる許可がない'],['読んだ行','0行']];
 },[{item:'east'},{item:'west'},{item:'other'}]);
const locate=measurement('係が原本と同じ内容だと確かめた写しを使います。許可された帳面から「再開」と書かれた行を探し、時刻を控えましょう。',
 [['place','調べる帳面',{west:'西の掲示だけ',all:'東と西の掲示'}]],
 ({place})=>{
  const covered=archive.filter(({approved},index)=>approved&&(place==='all'||index===1));
  const found=covered.flatMap(({name,lines})=>lines.flatMap((line,index)=>line.includes('再開')?[name+'の'+(index+1)+'行目：'+line]:[]));
  return [['開いた帳面',covered.length+'冊'],['「再開」を含む行',found.length+'件'],['見つけた控え',found.join('、')||'なし']];
 },[{place:'west'},{place:'all'}]);

export const secHarborProtectedRecords={
 'workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident':changingConditions([preserve,sources]),
 'workshop-design-an-independent-audit-log-with-protected-sequence-and-time':changingConditions([fields,loss]),
 'workshop-recover-a-permitted-note-from-a-verified-training-disk-image':changingConditions([allowed,locate]),
};
