export const guideNoticeCards=[
 '改変と再配布が認められた MIT ライセンスのひな形を使う',
 '閲覧だけ許されたひな形を写して配る',
 '元の著作権表示を残す',
 '元の許諾表示を同梱する',
 'ひな形もすべて自分たちで作ったと書く',
 '使った部分の出典と、自分たちが変更した部分を書く',
];

export function runGuideNoticeTrial(cards){
 if(cards.includes(0)===cards.includes(1)){
  return {ok:false,lines:['使うひな形を一つ選びましょう。']};
 }
 const notices=cards.includes(2)&&cards.includes(3);
 const permitted=cards.includes(0)&&notices;
 const credited=cards.includes(5)&&!cards.includes(4);
 const lines=[
  cards.includes(0)?'ひな形の改変・再配布は条件つきで可能です。':'閲覧の許可だけでは、このひな形を再配布できません。',
  `著作権表示は${cards.includes(2)?'あり':'なし'}。許諾表示は${cards.includes(3)?'あり':'なし'}。`,
  credited?'出典と自分たちの変更が分かります。':cards.includes(4)?'すべて自作と書くと、他者の貢献を隠します。':'出典と自分たちが変更した部分を示しましょう。',
 ];
 return {ok:permitted&&credited,lines};
}

const correctionActions=[
 {title:'担当者と配布先に知らせ、旧版を使わないようにする',ready:[],gives:'contained',result:'案内所と二つの窓口が、旧版の案内を止めました。'},
 {title:'公式の記録と照合し、配布元の時刻を直す',ready:['contained'],gives:'fixed',result:'配布元の時刻を公式の記録に合わせました。'},
 {title:'平日と休日の表示を試し、別の担当者にも確認を頼む',ready:['fixed'],gives:'checked',result:'修正版の平日と休日の表示を、二人で確かめました。'},
 {title:'両方の窓口に修正版を届け、差し替えを確認する',ready:['checked'],gives:'replaced',result:'二つの窓口とも旧版から修正版に差し替わりました。'},
 {title:'配布元だけ差し替え、窓口の旧版は残す',ready:['checked'],gives:'source-only',result:'配布元だけ更新され、窓口の旧版が残りました。'},
];
export const guideCorrectionCards=correctionActions.map(({title})=>title);

export function runGuideCorrectionTrial(choices){
 const completed=new Set(),lines=[];
 for(const choice of choices){
  const action=correctionActions[choice];
  if(action.ready.every(step=>completed.has(step))){
   completed.add(action.gives);
   lines.push(action.result);
  }else{
   lines.push(`${action.title}。先に済ませる作業が残っています。`);
  }
 }
 return {ok:completed.has('replaced')&&!completed.has('source-only')&&choices.length===4,lines};
}
