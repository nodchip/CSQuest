import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const reports={
  morning:{observed:'8:00',arrived:'8:13',open:true},
  later:{observed:'8:10',arrived:'8:12',open:false},
};
const byTime=['order','報告を並べる順',{observed:'橋を見た時刻',arrived:'案内所に届いた時刻'}];
const arrivals=measurement('見回りの札が二枚届きました。先に橋を見た係は、途中で足を止めたので後から戻りました。札をどちらの時刻で並べるか変え、最後の札を使うとどんな案内になるか試そう。',
  [byTime],
  ({order})=>{
    const notices=Object.values(reports).sort((a,b)=>a[order].localeCompare(b[order]));
    const used=notices.at(-1);
    return [['使った札が橋を見た時刻',used.observed],['札が届いた時刻',used.arrived],
      ['旅人への案内',used.open?'川橋へ進むよう勧めた':'川橋を避けるよう伝えた'],
      ['実際の川橋',used.open!==reports.later.open?'通行止めのため手前で止まる':'案内と現地が合った']];
  },
  [{order:'arrived'},{order:'observed'}],
  ({order})=>picture('見回りの札を選んだ順',ctx=>{
    const notices=Object.values(reports).sort((a,b)=>a[order].localeCompare(b[order]));
    for(const [i,notice] of notices.entries()){
      const x=28+i*154;
      ctx.fillStyle=i?'#dbb07a':'#a4c3b1';ctx.fillRect(x,51,139,79);
      ctx.fillStyle='#274337';ctx.fillText('見た時刻 '+notice.observed,x+12,74);
      ctx.fillText('届いた時刻 '+notice.arrived,x+12,95);
      ctx.fillText(notice.open?'通れる':'通行止め',x+12,116);
    }
  }));

const conflicting=measurement('同じ時刻に川橋を見た二人の札には、「通れる」と「閉じた」と書いてあります。旅人がいる場所も川の手前としか分かりません。橋に向かわせる場合と、係に確かめる間に迂回を案内する場合を試そう。',
  [['bridge','食い違う札を受けたら',{open:'通れるほうの札を使う',check:'見回り係に確かめる'}],
    ['place','旅人の居場所',{guess:'橋の前にいると決める',ask:'目の前の目印を聞く'}]],
  ({bridge,place})=>{
    const located=place==='ask';
    const closed=bridge==='check';
    return [['旅人の居場所',located?'井戸の脇だと分かった':'川の手前のどこか'],
      ['川橋',closed?'見回り係が通行止めを確認した':'通れるか確かめていない'],
      ['旅人への案内',closed?(located?'井戸から峠へ迂回':'案内板で迂回路を案内'):'橋へ進む案内を出した']];
  },
  [{bridge:'open',place:'guess'},{bridge:'check',place:'guess'},{bridge:'check',place:'ask'}]);

const itinerary=measurement('井戸の脇にいる旅人から、手当て所へ行きたいと聞きました。案内係が旅の帳面に残すものを替えて、今の道案内に何が要るか調べよう。',
  [['notes','手元に残す情報',{enough:'今いる場所・行き先・橋の報告',history:'今の情報と先週までの旅の記録',noReport:'今いる場所と行き先だけ'}]],
  ({notes})=>{
    const fields=['現在地','行き先'];
    if(notes!=='noReport')fields.push('橋の報告');
    if(notes==='history')fields.push('先週までの旅');
    return [['帳面に残ったもの',fields.join('・')],['手当て所への案内',fields.includes('橋の報告')?'井戸から峠を通る':'川橋の確認を待つ']];
  },
  [{notes:'enough'},{notes:'history'},{notes:'noReport'}]);

const tokens=[0,1,2,3];
const reportYes=(answer,token)=>token===3?!answer:answer;
const actual=['answer','元の答え',{yes:'朝がよい',no:'夕方がよい'}];
const observedCount=(answer,votes)=>votes.filter(token=>reportYes(answer,token)).length;
const ballot=measurement('配達の時間を選ぶ票です。投函する前に袋から石を引きます。三つの白い石なら元の答えのまま、黒い石なら答えを反対にします。どちらの答えでも四つの石を一つずつ試そう。',
  [actual],
  ({answer})=>{
    const morning=observedCount(answer==='yes',tokens);
    return [['四つの石から届く票',tokens.map(token=>reportYes(answer==='yes',token)?'朝':'夕方').join('・')],
      ['朝の票が届く石',morning+'つ／4つ']];
  },
  [{answer:'yes'},{answer:'no'}],
  ({answer})=>picture('袋の石から届く票',ctx=>{
    for(const token of tokens){
      const x=25+token*80,y=42;
      ctx.fillStyle=token===3?'#43534b':'#e8e3d4';ctx.fillRect(x,y,57,37);
      ctx.fillStyle=token===3?'#fff':'#274337';ctx.fillText(token===3?'黒':'白',x+14,y+23);
      ctx.fillStyle='#274337';ctx.fillText(reportYes(answer==='yes',token)?'朝':'夕方',x+12,y+67);
    }
  }));

const totals=measurement('百人から届いた票を数えます。袋の決まりに合わせて、最初から朝を望んでいた人の割合を見積もろう。石の引き方によって、同じ町でも集計は少し変わります。',
  [['votes','朝として届いた票',{50:'50票',60:'60票',65:'65票'}]],
  ({votes})=>{
    const observed=Number(votes);
    const estimate=(observed-25)*2;
    return [['そのまま数えた朝の票',observed+'%'],['石の分を調整した見積もり',estimate+'%']];
  },
  [{votes:50},{votes:60},{votes:65}]);

function allDraws(times){
  if(times===0)return [[]];
  return allDraws(times-1).flatMap(prefix=>tokens.map(token=>[...prefix,token]));
}
const repeat=measurement('同じ人からもう一度票を集めるときも、石を袋に戻して引き直します。届いた票が毎回「朝」だった場合、元の答えが朝の場合と夕方の場合で、そのような引き方がいくつあるか比べよう。',
  [['times','同じ人から集める回数',{1:'一回',2:'二回',3:'三回'}]],
  ({times})=>{
    const draws=allDraws(Number(times));
    const morning=draws.filter(draw=>draw.every(token=>reportYes(true,token))).length;
    const evening=draws.filter(draw=>draw.every(token=>reportYes(false,token))).length;
    return [['元の答えが朝のとき',morning+'通り／'+draws.length+'通り'],['元の答えが夕方のとき',evening+'通り／'+draws.length+'通り'],
      ['同じ「朝」の票がそろう起こりやすさ',morning/evening+'倍']];
  },
  [{times:1},{times:2},{times:3}]);

export const workshopBridgeNoticesAndBallotsExperiments={
  'workshop-check-when-and-where-the-bridge-report-was-made':changingConditions([arrivals,conflicting,itinerary]),
  'workshop-count-the-votes-without-revealing-an-individual-answer':changingConditions([ballot,totals,repeat]),
};
