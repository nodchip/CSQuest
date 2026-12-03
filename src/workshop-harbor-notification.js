import {changingConditions,measurement} from './workshop-measurements.js';

const schedule=measurement('港の名簿が外へ渡ったと朝10時に分かりました。港の仕事を見守る組合には、分かった時から三日以内を目安に報告します。困りそうな旅人には急いで伝えます。時間を進めて、何を先に送れるか試そう。',
 [['moment','気づいてからの時間',{hour:'1時間',day:'2日',late:'4日'}],
  ['plan','知らせを出す時',{full:'すべての事情が分かるまで待つ',send:'分かったことを先に送り、残りは続報で知らせる'}]],({moment,plan})=>{
   const elapsed={hour:1,day:48,late:96}[moment];
   const complete=elapsed>=96, posted=plan==='send'||complete;
   return [['組合が受け取った知らせ',posted?(elapsed>72?'三日を過ぎたので遅れた理由も伝える':
    'いま分かることを受け取り、続報を待つ'):'まだ知らせは届いていない'],
    ['旅人への連絡',posted?(elapsed>1?'知らせを待つ間、旅人は自分で備えられなかった':'早く知らせを受け、相談を始められた'):
      '旅人は名簿が外へ出たことを知らない']];
 },[{moment:'hour',plan:'full'},{moment:'hour',plan:'send'},{moment:'day',plan:'send'},{moment:'late',plan:'full'}]);

const letter=measurement('組合に送る調べの控えと、旅人へ送る知らせを分けます。旅人には何があったか、どんな困り方があり、どこへ相談できるか伝えます。名簿を同封したらどうなるかも確かめよう。',
 [['letter','旅人へ送るもの',{bare:'名簿が外へ渡ったとだけ書く',
  list:'起きたことと相談先を書き、名簿も同封する',
  clear:'起きたこと、困りそうなこと、取った対応と相談先を書く'}]],({letter})=>[
   ['旅人に分かったこと',letter==='bare'?'何があったか分かるが、相談先が分からない':'自分に起き得ることを相談できる'],
   ['ほかの旅人の名前',letter==='list'?'同封した名簿から別の旅人の名前も読める':'知らせには名簿を添えていない'],
   ['組合に残す控え','知った時刻、判断の理由、知らせと続報の記録'],
 ],[{letter:'bare'},{letter:'list'},{letter:'clear'}]);

export const workshopHarborNotification={
 'workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices':changingConditions([schedule,letter]),
};
