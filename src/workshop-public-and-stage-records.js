import {changingConditions,measurement} from './workshop-measurements.js';

const times={outer:'家族も目にする受け取り箱',inner:'本人が開いた札の内側',hall:'札を持っていない人の窓口'};
const reservation=measurement('治療所から次の訪問について知らせます。受け取り箱で見える文、本人が開く文、札を持たない人が聞ける窓口を確かめよう。',
  [['place','知らせを見る場所',times],['note','知らせに書く内容',{full:'訪ねる用事の詳しい説明まで',short:'訪問の知らせだけ、日時は本人が確認'}]],({place,note})=>{
    const contents=place==='hall'?'係が本人の話を聞き、日時を確認する':place==='inner'?'本人が日時と案内を確認できる':note==='full'?'家族にも用事の細かい話が見える':'用事の細かい話を出さない';
    return [['そこで分かること',contents]];
  },[{place:'outer',note:'full'},{place:'outer',note:'short'},{place:'inner',note:'short'},{place:'hall',note:'short'}]);
const reception=measurement('日時を知りたい人、日にちを替えたい人、治療の相談をしたい人が来ます。短い返事を作る札と、人に聞ける窓口をどう使うか調べよう。',
  [['task','尋ねたいこと',{date:'帳面にある日時',move:'訪ねる日の変更',care:'治療についての相談'}],
   ['route','返事のしかた',{scroll:'控えから案内を返す札だけ',human:'係が本人に確かめられる窓口'}]],({task,route})=>{
    const direct=route==='human';
    return [['尋ねた人ができたこと',task==='date'?'帳面の日時を確認できた':direct?
      task==='move'?'係と別の日時を確かめた':'治療を担当する人に話を聞いてもらえた':'人に聞ける窓口が必要']];
  },[{task:'date',route:'scroll'},{task:'move',route:'scroll'},{task:'move',route:'human'},{task:'care',route:'human'},{task:'care',route:'scroll'}]);

const help=measurement('広間の掲示で嫌なことを言われた旅人が、もう受け取りたくないと相談に来ました。本人の目に入る便と、係に見える控えを別々に整えよう。',
  [['display','旅人が見る掲示',{show:'掲示は今までどおり見える',hide:'その送り手の知らせを隠す'}],
   ['report','相談の届け方',{open:'同じ広間に相談を書く',private:'非公開の窓口へ届ける'}]],({display,report})=>{
    return [['その送り手からの知らせ',display==='hide'?'旅人の手元で隠れた':'まだ旅人に見える'],
      ['相談の控えを開ける人',report==='private'?'担当の係だけ':'広間に来た人にも見える']];
  },[{display:'show',report:'open'},{display:'hide',report:'open'},{display:'hide',report:'private'}]);
const followReports=measurement('係が広間を使う人に、何を相談できるか知らせます。見直しを頼みたい人や初めての人に、案内が届くか確かめよう。',
  [['wish','広間に来た人',{question:'初めてで質問の仕方を知らない',appeal:'返事をもらったが、内容を見直してほしい',tally:'困っている人が相談できたか知りたい'}],
   ['desk','係が用意したもの',{old:'相談便を受け取った回数だけ',support:'初めての人への案内、別の係の見直し、返事を待った時間の記録'}]],({wish,desk})=>{
    return [['今分かること',desk==='old'?'相談便を何通受け取ったか':wish==='question'?'初めての質問を送る場所が分かる':
      wish==='appeal'?'別の係に見直しを頼める':'返事までの時間も分かる。相談できなかった人の話は別に聞く']];
  },[{wish:'question',desk:'old'},{wish:'question',desk:'support'},{wish:'appeal',desk:'support'},{wish:'tally',desk:'support'}]);

const works={print:'木版刷りの絵',song:'楽士が演奏した曲の写し',draft:'工房の台が用意した新しい絵の候補'};
const verifyWork=measurement('舞台に使う絵や音を集めました。最初の上演で使える条件と、絵や音を後で箱に入れて配れる条件を照らそう。',
  [['work','舞台に使うもの',works],['use','使う場面',{stage:'最初の上演で使う',give:'箱に入れて他の町にも配る'}]],({work,use})=>{
    const answer=work==='print'?(use==='stage'?'借りた木版を最初の上演で見せられる':'木版の写しを配る了承はまだない'):
      work==='song'?'楽士の名前と、録音を配る条件を確認する':'台に渡した見本と出来た絵、使う条件を確かめる';
    return [['今回調べること',answer]];
  },[{work:'print',use:'stage'},{work:'print',use:'give'},{work:'song',use:'give'},{work:'draft',use:'give'}]);
const trackWorks=measurement('舞台の絵を別の人が描いたかもしれないと知らせが来ました。前に箱へ入れた版と、今回使った絵について残した帳面を比べます。',
  [['records','係が開ける記録',{name:'絵の名前だけ',history:'作者と届いた日、許可、どの版で使ったか'}],
   ['action','知らせが届いた後の扱い',{wait:'今ある舞台では使い続ける',hold:'絵を使うのをいったん止め、担当が照合する'}]],({records,action})=>{
    return [['分かったこと',records==='history'?'問い合わせ先と配った版を辿れる':'どの人からどの版を受け取ったか分からない'],
      ['今その絵が出るか',action==='hold'?'照合が済むまでは出ない':'今も舞台で使っている']];
  },[{records:'name',action:'wait'},{records:'history',action:'wait'},{records:'history',action:'hold'}]);

const pictureRights={allowed:'作者名、約束と手を入れた箇所を示せば使える',nonpay:'代金を取るなら持ち主に相談',unknown:'箱に元の約束の札がない'};
const picture=measurement('絵を入れた小さな舞台を配ります。見に来た人からお代をもらう場合、絵に添った約束で進められるか確かめよう。',
  [['rights','絵についてきた札',pictureRights],['sale','催しの扱い',{show:'お代をもらわず見せる',sell:'お代をもらう'}]],({rights,sale})=>{
    const paid=sale==='sell',known=rights!=='unknown';
    return [['今の約束で進められるか',!known?'元の約束を探す':rights==='nonpay'&&paid?'有料で使う了承を確かめる':'決められた表示を添えて使う']];
  },[{rights:'allowed',sale:'show'},{rights:'allowed',sale:'sell'},{rights:'nonpay',sale:'sell'},{rights:'unknown',sale:'sell'}]);
const packTools=measurement('舞台を動かす借りものの道具には、箱に添える札が決まっています。作者の札がいる場合と、仕掛けの原本の案内がいる場合を確かめよう。',
  [['tool','借りた道具の約束',{names:'作り手と約束を添える',source:'この仕掛けの原本への案内も付ける'}],
   ['bag','箱に入れるもの',{notice:'作り手と約束を書いた札',whole:'作り手と約束、配る版の原本への案内'}]],({tool,bag})=>{
    return [['その約束に合うか',tool==='source'&&bag!=='whole'?'原本の案内がまだない':'必要な取り決めを添えられた']];
  },[{tool:'names',bag:'notice'},{tool:'source',bag:'notice'},{tool:'source',bag:'whole'}]);

export const workshopPublicAndStageRecords={
  'workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route':changingConditions([reservation,reception]),
  'workshop-respond-privately-to-a-harassment-report-and-improve-community-practices':changingConditions([help,followReports]),
  'workshop-check-the-rights-and-provenance-of-original-game-stage-assets':changingConditions([verifyWork,trackWorks]),
  'workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries':changingConditions([picture,packTools]),
};
