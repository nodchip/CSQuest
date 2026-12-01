function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const formatFestivalTimeForReaders={
 observe:step(["表示言語と場所を別々に選ぶ。同じ時間帯なら言語を変えても同じ時刻を示す","英語を選ぶと、常にロサンゼルスの時刻を表示する","UTC の日付を固定し、東京でも4月3日と表示する"],0,["同じ瞬間でも場所によって現地の日付と時刻が変わり、書式は言語・地域設定で変わります。","言語の希望から旅人が見る場所は決められません。","時差によって日付をまたぐことがあります。"],{caption:"2024年4月3日23:30 UTC に対応する表示",columns:["場所","日本語で確認した年月日・時分","英語（英国）で確認した日月年・時分"],rows:[["東京","2024/04/04 08:30","04/04/2024 08:30"],["ロサンゼルス","2024/04/03 16:30","03/04/2024 16:30"]]}),
 review:step(["言語の翻訳を終えれば、日付の境界と順序は考慮しなくてよい","場所と日付の読み方が伝わるよう、言葉や表示形式を選べるようにする","数字は同じなので、読み方も世界中で同じと考える"],1,["翻訳する文と、時刻や日付を変換する処理は別です。","国際化では、翻訳できる文と日付などの表記を分け、初めから地域や言語に合わせて変えられるようにします。","日と月の順序は地域設定で異なります。"],{caption:"短い日付を共有する場合",columns:["表示","読み方の例"],rows:[["03/04/2024","英国の日月年なら4月3日"],["03/04/2024","米国の月日年なら3月4日"],["補足","月名や年月日の順番、現地の時間帯を明記できる"]]}),
};
import {localeZones,localeTimeFormat} from './locale-time-workshop.js';

function partsInOrder(language,zone){
 const {year,month,day,hour,minute}=localeTimeFormat(language,zone).values;
 return (language==='ja'?[year,month,day]:[day,month,year]).join('/')+` ${hour}:${minute}`;
}

formatFestivalTimeForReaders.observe.reference.rows=[
 [localeZones.tokyo.label,partsInOrder('ja','tokyo'),partsInOrder('gb','tokyo')],
 [localeZones.la.label,partsInOrder('ja','la'),partsInOrder('gb','la')]
];
