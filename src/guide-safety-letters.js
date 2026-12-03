import {changingConditions,measurement} from './workshop-measurements.js';

const witnessed=measurement('混んでいるのに、灯りに「空き」と出たという札が届きました。広場の控えを見て、試した人が見たことと、その理由を知っているかを分けて書こう。',
 [['entry','点検の報告に書くこと',{lamp:'混んでいた時刻と「空き」の表示、配る控えにその時刻がないこと',
   motive:'誰かがわざと都合の悪いことを隠したと書く'}]],({entry})=>[
   ['別の係が確かめられること',entry==='lamp'?'どの時刻の表示と控えを比べるか分かる':'誰が何をしたかを示す控えがない'],
   ['まだ分からないこと','その時刻の記録が外れた理由'],
 ],[{entry:'motive'},{entry:'lamp'}]);

const route=measurement('責任者に直してもらえる場合、責任者自身が関わっているかもしれない場合、別の町の係が扱うか分からない場合を比べ、誰に相談できるか考えよう。',
 [['case','問題が届いた状況',{normal:'当番の責任者が灯りをすぐ止められる',
   afraid:'責任者に知らせたら作業を外される心配がある',unseen:'別の町の点検窓口にも相談できるか調べる'}],
  ['desk','話を渡す先',{normal:'修理を指示する当番の責任者',afraid:'責任者と別に判断する組合の点検係',
   unseen:'別の町でこのことを扱えると確かめた窓口'}]],({case:incident,desk})=>[
   ['この経路でできること',incident===desk?{normal:'灯りを止め、いつの表示か確かめる',
    afraid:'事情を預けた人を明かす範囲を抑えて調べられる',unseen:'その窓口が扱う条件に照らして相談できる'}[desk]:
    'この経路だけでは、今の心配に答えられない'],
 ],[{case:'normal',desk:'normal'},{case:'afraid',desk:'afraid'},{case:'unseen',desk:'unseen'}]);

const pause=measurement('灯りはまだ、混む場所を「空き」と知らせています。どうして控えに残らなかったのかを調べながら、旅人をいま案内する方法を替えよう。',
 [['plan','今いる旅人への案内',{stay:'灯りを出したまま点検の結果を待つ',board:'灯りを止め、当番が確かめた札に戻す'}]],({plan})=>[
   ['旅人が見た案内',plan==='stay'?'混んでいる場所に「空き」と出た':'当番がいまの混み方を知らせた'],
   ['あとで調べること','表示を見た条件と、控えに記録が抜けた理由'],
 ],[{plan:'stay'},{plan:'board'}]);

const promise=measurement('相談をした人に、どの窓口がこの仕事を扱えるか説明します。何でも守れると言い切る案と、守れる範囲を事前に確かめる案で、返事の違いを見よう。',
 [['plan','係が確かめること',{name:'どの窓口でも同じ条件で守れると伝える',scope:'仕事、疑いの内容、出す先、名前を守る範囲を確かめる'}]],({plan})=>[
   ['旅人に渡した案内',plan==='scope'?'この相談に合う窓口と、名前を読む必要のある係を調べた':
    'どの窓口が扱えるか、誰が名前を読むかは分からないまま'],
 ],[{plan:'name'},{plan:'scope'}]);

const fairness=measurement('相談の封は独立した点検係に届きました。灯りを直す人、点検する人、ほかの人に何を分けて知らせるか試そう。',
 [['plan','控えを読む人',{all:'名前と報告書を全員に回す',
  none:'どの係にも記録を渡さない',limits:'修理にいる条件と、点検が預かる報告を分ける'}]],({plan})=>[
   ['修理に必要な条件',plan==='none'?'混んだ時に何が出たか伝わらない':'表示と時刻の食い違いを調べられる'],
   ['報告した人の名前',plan==='all'?'知らなくてよい係にも広がる':plan==='limits'?'必要な点検の係にだけ届く':'点検する係にも事情が届かない'],
 ],[{plan:'all'},{plan:'none'},{plan:'limits'}]);

const issue=measurement('出す日を早めたいという意見と、危ない誤表示の控えが外れたという知らせの二つが来ました。相談の窓口を変えて、決められることを比べよう。',
 [['problem','調べたいこと',{date:'公開日を早めるか',report:'危ない試しの控えが外れている'}],
  ['path','話を持っていく所',{meeting:'広場で日取りを決める相談',inspect:'担当と別の点検係'}]],({problem,path})=>[
   ['話し合いや点検の結果',problem==='date'?
    (path==='meeting'?'残る準備と日取りを一緒に決められる':'点検の係だけでは広場の日取りを決められない'):
    (path==='inspect'?'点検係が元の控えを見て、条件を確認できる':'日取りを決めても、控えが外れた理由は分からない')],
 ],[{problem:'date',path:'meeting'},{problem:'report',path:'meeting'},{problem:'report',path:'inspect'}]);

export const guideSafetyLetters={
 'guide-safety-dissent':changingConditions([witnessed,route,pause,promise,fairness,issue]),
};
