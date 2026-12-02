import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const letters={active:'サキがリカに荷を渡した',passive:'リカはサキから荷を渡された',reverse:'リカがサキに荷を渡した'};
function readDelivery(text){
  const passive=text.match(/^(.+)は(.+)から荷を渡された$/);
  if(passive)return [passive[2],passive[1]];
  const active=text.match(/^(.+)が(.+)に荷を渡した$/);
  return [active[1],active[2]];
}
const roles=measurement('同じ荷物について三枚の知らせが届きました。誰の名前が先に書かれているかだけで決めると、渡した人を取り違えることがあります。三枚を読み、渡した人と受け取った人を確かめよう。',
  [['letter','読む知らせ',letters]],
  ({letter})=>{
    const [from,to]=readDelivery(letters[letter]);
    return [['荷を渡した人',from],['荷を受け取った人',to]];
  },
  [{letter:'active'},{letter:'passive'},{letter:'reverse'}],
  ({letter})=>picture('伝言に書かれた荷の受け渡し',ctx=>{
    const [from,to]=readDelivery(letters[letter]);
    ctx.fillStyle=letter==='passive'?'#a2bfaa':'#d7ad77';ctx.fillRect(25,40,298,83);
    ctx.fillStyle='#274337';ctx.fillText(letters[letter],36,68);
    ctx.fillText(from+' → '+to,36,100);
  }));

const gateRecords={split:[['北門'],['南門']],shared:[['北門','南門'],['北門']],missing:[['北門'],[]]};
const gates=measurement('「どの使者も、ある門で荷を渡した」と聞きました。使者ごとに違う門でよいのか、全員が同じ門で渡したのか、帳面を替えて二つの読みを照らそう。',
  [['record','使者二人の帳面',{split:'一人は北門、もう一人は南門',shared:'二人とも北門を使った',missing:'一人分だけ北門の記録がある'}]],
  ({record})=>{
    const entries=gateRecords[record];
    const common=entries[0].filter(gate=>entries.every(person=>person.includes(gate)));
    return [['全員に門の記録があるか',entries.every(gates=>gates.length)?'二人ともある':'片方の記録がない'],
      ['共通して記録にある門',common.join('・')||'見つからなかった']];
  },
  [{record:'split'},{record:'shared'},{record:'missing'}]);

const moments={before:'荷を渡してから門を閉じた',during:'荷を渡している間に門が閉じた',unclear:'荷を渡し、門についても話した'};
const timing=measurement('荷を渡したときの知らせを読みます。門が閉じたのはそのあとか、渡している最中か、知らせに書かれている言葉を確かめよう。',
  [['event','読む知らせ',moments]],
  ({event})=>{
    const text=moments[event];
    const relation=text.includes('してから')?'荷を渡したあと':text.includes('間に')?'荷を渡している途中':'門が閉じたかは書かれていない';
    return [['門が閉じたのは',relation]];
  },
  [{event:'before'},{event:'during'},{event:'unclear'}]);

const messages={think:'橋が開いていると思う',wish:'橋が開いていてほしい',plan:'渡し場の係に確認するつもりだ',done:'渡し場の係に聞いた。橋は閉じている'};
const speak=measurement('使者の言葉を、使者が考えていることと、係に確かめたことに分けて写します。願いや予定の札で、橋が開いていると案内できるか試そう。',
  [['message','使者の言葉',messages]],
  ({message})=>{
    const text=messages[message];
    const kind=text.endsWith('と思う')?'思っていること':text.endsWith('ほしい')?'願い':text.endsWith('つもりだ')?'これからの予定':'係に聞いた知らせ';
    return [['使者の言葉に書けること',kind],['橋の今の知らせ',message==='done'?'係によれば通行止め':'使者の言葉からは未確認']];
  },
  [{message:'think'},{message:'wish'},{message:'plan'},{message:'done'}]);

const books={grammar:{tag:'語の役目',answer:'grammar'},mirror:{tag:'別の土地の同じ意味の文',answer:'mirror'},opinion:{tag:'良かったかどうかの印',answer:'opinion'}};
const jobs=['job','調べる仕事',{grammar:'語の役目を見分ける',mirror:'別の土地の言い方に直す',opinion:'評判の良し悪しを分ける'}];
const library=measurement('書庫の三冊には、語の役目、別の土地で同じ意味になる文、役に立ったかを示す印のいずれかが付いています。仕事と帳面を選び、答え合わせに使えるか見よう。',
  [jobs,['book','使う帳面',{grammar:'語の役目の帳面',mirror:'土地ごとの言い方の帳面',opinion:'道具の評判の帳面'}]],
  ({job,book})=>[['帳面に載っている印',books[book].tag],['この仕事の答え合わせ',books[book].answer===job?'できる':'必要な印が載っていない']],
  [{job:'grammar',book:'opinion'},{job:'grammar',book:'grammar'},{job:'mirror',book:'mirror'},{job:'opinion',book:'opinion'}],
  ({job,book})=>picture('仕事に選んだ帳面',ctx=>{
    ctx.fillStyle=job===book?'#a1c2ad':'#d4aa79';ctx.fillRect(29,55,294,73);
    ctx.fillStyle='#274337';ctx.fillText(books[book].tag,41,82);
    ctx.fillText(job===book?'必要な印がある':'必要な印がない',41,107);
  }));

const tokens={
  port:[['1','名'],['2','動き'],['3','名'],['4','名'],['5','動き'],['6','名'],['7','名'],['8','名'],['2.1','動き']],
  hills:[['1','動き'],['2','名'],['3','動き'],['4','名'],['5','助け'],['6','名'],['3.1','助け']],
};
const dataset=['area','帳面を集めた場所',{port:'港',hills:'山'}];
const count=measurement('二つの土地の帳面は長さが違います。一枚ずつ番号を振った札だけ数え、補助の書き足しは除きます。「動き」だけを数える場合と「助け」の札も含める場合で、割合を比べよう。',
  [dataset,['kind','数える印',{motion:'動きだけ',helper:'動きと助け'}]],
  ({area,kind})=>{
    const words=tokens[area].filter(([id])=>!id.includes('.'));
    const matched=words.filter(([,label])=>label==='動き'||(kind==='helper'&&label==='助け')).length;
    return [['番号を振った札',words.length+'枚'],['選んだ印がある札',matched+'枚'],['帳面の中の割合',(100*matched/words.length).toFixed(1)+'%']];
  },
  [{area:'port',kind:'motion'},{area:'hills',kind:'motion'},{area:'hills',kind:'helper'}]);

const papers={port:[['渡した','済んだ'],['運ぶ','これから'],['読んだ','済んだ']],hills:[['渡した',''],['運ぶ',''],['読んだ','']]};
const annotations=measurement('行動が済んだかを数えます。山の帳面ではその欄が空です。付いている印だけで数えたあと、書き方を読んで印を付け直す場合を試そう。',
  [dataset,['mode','行動が済んだか確かめる方法',{labels:'帳面の印だけを見る',words:'言葉も読んで確かめる'}]],
  ({area,mode})=>{
    const notes=papers[area].map(([word,tag])=>tag||(mode==='words'?(word.endsWith('た')||word.endsWith('だ')?'済んだ':'これから'):'不明'));
    return [['済んだと読めた札',notes.filter(note=>note==='済んだ').length+'枚'],['まだ読めない札',notes.filter(note=>note==='不明').length+'枚']];
  },
  [{area:'port',mode:'labels'},{area:'hills',mode:'labels'},{area:'hills',mode:'words'}]);

export const workshopNoticeAndWordRecordsExperiments={
  'workshop-read-who-did-what-and-what-a-messenger-only-intends':changingConditions([roles,gates,timing,speak]),
  'workshop-count-tagged-words-across-language-archives':changingConditions([library,count,annotations]),
};
