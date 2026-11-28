function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const iterateAPrototypeForClosedRouteNotices={
 observe:step(["『西門は閉鎖』『東門へ』を加え、初めて来た人が同じ目的で東門を選べるか再試験する","5人の経験を記録せず、西門の札を同じ内容で大きくする","札を選ぶ前に東門を押す手順を教え、使いやすさを評価する"],0,["目的、最初の増分、観察から、迷った理由に関わる変更を試します。操作を教えずに結果を見られる課題を使います。","原因に関わる文と状態を追加し、実際に選んだ結果を見ます。","教えた場合は、初めての人が自分で選べたか判断しにくくなります。"],{caption:"最初の札を試した記録",columns:["段階","内容"],rows:[["利用の目的","西門が閉じた場合に、使える門を選ぶ"],["最初の増分","大きく『西門』『東門』だけを表示"],["試した結果","架空の5人中2人は西門を選んだ"]]}),
 review:step(["最初の問題との違いを確認し、次は暗い条件で表示を改善してまた試す","4人が選べたので、夜もすべての人が正しく選べると結論にする","一つでも困りごとが残ったため、最初の試験結果はすべて無意味とみなす"],0,["反復は変更の後にも続きます。所見と背景を記録し、次に改善する条件を選び、同じ目的で確認します。","少人数の前提と別の条件の不確かさを残します。","改善した点と新しく見えた課題を両方確かめます。"],{caption:"改修後の架空の観察",columns:["結果","観察したこと"],rows:[["昼の試行","5人中4人が助けなしで東門を選べた"],["薄暗い場面","文字が読みづらかったと言う人がいた"],["次の疑問","暗い条件で、変更した文と表示を使い分けられるか"]]}),
};
export {drawPaperRouteTrial as drawPaperIterationTrial} from './workshop-try-two-paper-notices-before-building-a-routing-tool.js';
