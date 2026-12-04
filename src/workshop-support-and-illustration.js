import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const villages={river:'川辺',hill:'丘',both:'両方の村'};
const targets={cost:'去年の薪の購入記録',need:'暖炉を焚けなかった日'};
const households=Object.entries({river:[45,47],hill:[25,43]}).flatMap(([village,[cost,need]])=>
  Array.from({length:60},(_,i)=>({village,need:i<50,cost:i<cost||(i>=50&&i<53),cold:i<need||(i>=50&&i<51)})));
function supportCounts(village,target){
  const rows=households.filter(r=>village==='both'||r.village===village);
  const qualifies=target==='cost'?'cost':'cold';
  const needs=rows.filter(r=>r.need);
  const selected=rows.filter(r=>r[qualifies]);
  const found=needs.filter(r=>r[qualifies]).length;
  return [['選んだ家',selected.length],['手伝いが必要な家',needs.length],['必要な家に届く割合',found+'／'+needs.length],
    ['必要なのに選ばれなかった家',needs.length-found],['必要でないのに選ばれた家',selected.length-found]];
}
const needVersusPurchase=measurement('冬を越す薪を届けます。去年に薪を買えなかった家もあります。選ぶ手がかりを替えて、必要なのに選ばれなかった家を数えよう。',
  [['target','選ぶ手がかり',targets]],({target})=>supportCounts('both',target),[{target:'cost'},{target:'need'}]);
const checkSeparate=measurement('両方の村の合計を見たあと、川辺と丘を別々に見ます。去年の買い物の記録だけを使うと、どの村で届きにくかったでしょう。',
  [['village','帳面の範囲',villages]],({village})=>supportCounts(village,'cost'),[{village:'river'},{village:'hill'},{village:'both'}]);
const coldHomes=measurement('どちらも同じ数の家を調べました。二つの手がかりを替えながら、村ごとに、必要な家に何軒届くかを確かめよう。',
  [['village','調べる村',{river:villages.river,hill:villages.hill}],['target','選ぶ手がかり',targets]],
  ({village,target})=>supportCounts(village,target),
  [{village:'river',target:'cost'},{village:'hill',target:'cost'},{village:'river',target:'need'},{village:'hill',target:'need'}]);

const compareLists=measurement('薪を運べる家は全部で四軒です。使う帳面で、丘から選ばれる家の数が変わるか見よう。',
  [['target','四軒を選ぶときに見る帳面',targets]],({target})=>{
    const rows=[['river',8,6],['river',7,8],['river',6,5],['river',5,3],['hill',2,9],['hill',1,7],['hill',0,4]];
    const index=target==='cost'?1:2;
    const chosen=rows.sort((a,b)=>b[index]-a[index]).slice(0,4);
    const hill=chosen.filter(([which])=>which==='hill').length;
    return [['配れる家',chosen.length],['川辺から選ばれた家',chosen.length-hill],['丘から選ばれた家',hill],
      ['選んだ家が暖炉を焚けなかった日（合計）',chosen.reduce((sum,row)=>sum+row[2],0)]];
  },[{target:'cost'},{target:'need'}]);
const provideReview=measurement('丘の家が「暖炉を焚けなかった日を帳面で確かめてほしい」と書いてきました。返事の届け方を替え、どこで見直しが止まるか調べよう。',
  [['notice','家に渡す返事',{only:'今回は選ばれませんでした',grounds:'参照した日数と知らせを返す窓口'}],
   ['review','窓口に届いた便への対応',{none:'配達の問い合わせと一緒に保管',check:'係が原簿と照合して、誤りを直す'}]],({notice,review})=>{
    const reaches=notice==='grounds';
    const corrected=reaches&&review==='check';
    const days=corrected?7:2;
    return [['家に分かる理由',reaches?'帳面には2日とある':'なし'],['見直しの便',!reaches?'送り先を知らない':corrected?'照合して訂正した':'受け取ったが照合していない'],
      ['現在の帳面',days+'日'],['薪の便',days>=6?'受け取れる':'まだ受け取れない']];
  },[{notice:'only',review:'none'},{notice:'grounds',review:'none'},{notice:'grounds',review:'check'}]);
const checkContacts=measurement('丘の家では、昼に窓口に行けないという連絡も届きました。返事を受け付ける時間と届け方を替え、同じ申立てが届くか比べよう。',
  [['desk','便の受け取り方',{day:'昼に窓口で受け取る',both:'昼の窓口と、いつでも使える投書箱'}]],({desk})=>{
    const hasTime=desk==='both';
    return [['昼に来られない家の便',hasTime?'投書箱に届いた':'窓口に届かなかった'],['記録を照合する人',hasTime?'窓口の係':'まだ受付前']];
  },[{desk:'day'},{desk:'both'}]);

const ledgerLine=measurement('窓口の帳面には、薪の在庫、焚けなかった日、届いたという控えの三つが載っています。印を一つずつ替えて、点がどこから来たか調べよう。',
  [['record','帳面に入れること',{first:'在庫が少ない、焚けない日あり、配達済みの印あり',fix:'配達済みの印を取り消す',rule:'印はそのまま、配達の印の重みだけ替える'}]],({record})=>{
    const part=[2,3,record==='fix'?0:record==='rule'?-2:-1];
    return [['薪の残りの点',part[0]],['焚けなかった日の点',part[1]],['配達済みの印の点',part[2]],
      ['合計の点',part.reduce((sum,x)=>sum+x,0)],['家の暖炉を見に行ったか','まだ見に行っていない']];
  },[{record:'first'},{record:'fix'},{record:'rule'}]);
const reviewRule=measurement('誤記を直した帳面と、点の付き方を替えた帳面があります。同じ家を見直すとき、いま分かったことをどこまで伝えられるでしょう。',
  [['evidence','調べるもの',{trace:'点の内訳だけ',visit:'帳面と現地の様子を照合',outcomes:'帳面の点とその後の配達結果をまとめて照合'}]],({evidence})=>{
    const checked=evidence==='outcomes';
    return [['点の内訳',evidence==='trace'?'確かめた':'照合の前に確かめた'],
      ['その家の暖炉',evidence==='trace'?'様子は分からない':'焚けなかった日があると確認'],
      ['今後の配達にも点を使えるか',checked?'実際の結果と比べる材料ができた':'別の家でも確かめる必要がある']];
  },[{evidence:'trace'},{evidence:'visit'},{evidence:'outcomes'}]);

const verifyMoreHomes=measurement('支援の判定で同じ点だった二軒を訪ねました。実際に何が届いたかを比べ、同じ点だけを見ていたら何を見落とすか調べよう。',
  [['samples','何を照らすか',{model:'点をつけた規則だけ',inspect:'二軒の配達の結果',cold:'配達の結果と、暖炉を焚けなかった日'}]],({samples})=>{
    const homes=[{score:4,sent:true,coldDays:1},{score:4,sent:false,coldDays:8}];
    return [['同じ点の家',homes.length],['届かなかった便',samples==='model'?'分からない':homes.filter(h=>!h.sent).length],
      ['届かなかった家で暖炉を使えなかった日',samples==='cold'?homes.find(h=>!h.sent).coldDays:'分からない']];
  },[{samples:'model'},{samples:'inspect'},{samples:'cold'}]);

const requests={
  bridge:{label:'左の橋に灯り二つ、右に一つ',goal:[2,1]},
  gate:{label:'左の門に灯り一つ、右に二つ',goal:[1,2]},
};
const variants={fast:'下絵一枚目',wide:'下絵二枚目',checked:'係が注文と照らして描き直した絵'};
function drawn(request,draft){
  const {goal}=requests[request];
  if(draft==='checked')return goal;
  if(draft==='wide')return [goal[1],goal[0]];
  return [goal[0],goal[1]+1];
}
const drawingOptions=[['request','絵の注文',Object.fromEntries(Object.entries(requests).map(([id,r])=>[id,r.label]))],['draft','見せる絵',variants]];
function drawingRows({request,draft}){
  const sides=drawn(request,draft);
  const {goal}=requests[request];
  const count=sides[0]+sides[1]===goal[0]+goal[1];
  const position=sides.every((n,i)=>n===goal[i]);
  return [['絵の灯りの数',sides[0]+sides[1]],['左／右',sides.join('／')],['数は注文どおりか',count?'合う':'合わない'],
    ['左右は注文どおりか',position?'合う':'合わない']];
}
function drawingPicture({request,draft}){
  return workshopCanvasPicture(variants[draft]+'。左と右の灯りを見比べる',ctx=>{
    const width=ctx.canvas.width,height=ctx.canvas.height;
    ctx.fillStyle='#171d33';ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#8d7766';ctx.fillRect(0,height*.63,width,height*.16);
    ctx.fillStyle='#c4aea2';ctx.fillRect(width*.49,height*.23,width*.02,height*.68);
    drawn(request,draft).forEach((count,side)=>{
      for(let j=0;j<count;j++){
        const x=width*(.13+.49*side+.095*j),y=height*.49;
        ctx.fillStyle='#fff09d';ctx.beginPath();ctx.arc(x,y,Math.min(width,height)*.07,0,2*Math.PI);ctx.fill();
      }
    });
  });
}
const draftCheck=measurement('画工から、注文をもとにした二枚の下絵が届きました。灯りの数と左右が合うか、片方ずつ調べよう。',
  drawingOptions,drawingRows,[{request:'bridge',draft:'fast'},{request:'bridge',draft:'wide'},{request:'gate',draft:'wide'}],drawingPicture);
const finalUse=measurement('壁に飾る下絵なら、雰囲気を見せられます。灯りを取りつける係に渡す絵では、正しい位置と数が必要です。誰が照合した絵かも確認しよう。',
  [...drawingOptions,['use','絵を渡す相手',{mood:'飾りの相談をする画工',repair:'灯りを取りつける係'}]],({request,draft,use})=>{
    const rows=drawingRows({request,draft});
    return [...rows,['この絵でできること',use==='mood'?'飾りの雰囲気を相談できる':rows[3][1]==='合う'?'注文に合わせて灯りをつけられる':'灯りをつける前に注文と照合する']];
  },[{request:'bridge',draft:'fast',use:'mood'},{request:'bridge',draft:'fast',use:'repair'},
    {request:'bridge',draft:'checked',use:'repair'},{request:'gate',draft:'checked',use:'repair'}],drawingPicture);

const verifyDifferentOrders=measurement('橋の注文と門の注文を続けて受けました。橋と照らして合っていた絵を門にも使うと、左右がいくつ合うか調べよう。',
  [['plan','係に渡す絵',{reuse:'橋と門の両方に、橋の絵を渡す',individual:'注文ごとに照合した絵を渡す'}]],({plan})=>{
    const match=Object.keys(requests).filter(id=>{
      const marks=drawn(plan==='reuse'?'bridge':id,'checked');
      return marks.every((n,i)=>n===requests[id].goal[i]);
    });
    return [['数と左右が注文に合った絵',match.length+'／2'],['係に渡せる絵',match.map(id=>id==='bridge'?'橋':'門').join('、')]];
  },[{plan:'reuse'},{plan:'individual'}]);

export const workshopSupportAndIllustration={
  'workshop-check-the-prediction-target-and-measure-whose-need-was-missed':changingConditions([needVersusPurchase,checkSeparate,coldHomes]),
  'workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal':changingConditions([compareLists,provideReview,checkContacts]),
  'workshop-trace-a-candidate-score-and-know-what-its-explanation-proves':changingConditions([ledgerLine,reviewRule,verifyMoreHomes]),
  'workshop-use-an-image-generator-for-a-draft-and-check-relationships':changingConditions([draftCheck,finalUse,verifyDifferentOrders]),
};
