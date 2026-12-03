import {changingConditions,measurement} from './workshop-measurements.js';

const findings={
  guard:'前に当番だった人にも、いま帳面を直せる札を渡している',
  page:'名前に使った小なりの印を、掲示のひな形と混ぜている',
  count:'申し込み数が範囲に入るか確かめる前に、在庫を減らしている',
};
const location=measurement('受け付け台と掲示の点検で、三つの気になるところが見つかりました。作業のどこを直すか決め、指摘した係に見てもらおう。',
 [['finding','点検した係の札',findings],
  ['repair','見直す場所',{guard:'仕事のたび、その人がいま持つ許可を見る',page:'書いた名前は文字として掲示する',
    count:'許された数だけ受け取り、確かめてから在庫を変える'}]],({finding,repair})=>{
   const verified=finding===repair;
   return [['直した場所で確かめたこと',
    verified?{guard:'元の当番は帳面を直せない',page:'小なりの印を文字のまま読めた',count:'範囲を越えた申し込みでも在庫は変わらなかった'}[finding]:
    {guard:'帳面を直す時に今の許可をどう調べるか残った',page:'名前と掲示のひな形が混ざる問題が残った',
      count:'申し込みの数をいつ確かめるか残った'}[finding]]];
 },[{finding:'guard',repair:'guard'},{finding:'page',repair:'guard'},{finding:'page',repair:'page'},{finding:'count',repair:'count'}]);

const retest=measurement('修理した後も、いまの係や有効な数なら仕事ができるはずです。修理のあとに、受け付け係が普段使う三つの例を試そう。',
 [['sample','窓口で行うこと',{edit:'いまの当番が札を書き替える',
   note:'小なりの印が入った正しい名前を掲示する',count:'空きがある席を2人分申し込む'}]],({sample})=>[
   ['試した結果',{edit:'今の当番の札を受け付けた',note:'小なりの印は手書きのまま出た',count:'申し込みを受け付け、空きが2つ減った'}[sample]]
 ],[{sample:'edit'},{sample:'note'},{sample:'count'}]);

const harborNames={
 reed:"アシ'ミサキ",
 stone:'石橋の波止場',
 north:'北の波止場',
};
const quayList=[{number:1,name:harborNames.stone},{number:2,name:harborNames.reed}];
const search=measurement('港には波止場が二つあります。一方の名前を呼ぶ時に、小さな印も読み書きします。印がある名前もそのまま探せるよう、名前をどの札に書くか試そう。',
 [['method','名前の扱い',{drop:'小さな印を外した名前で探す',separate:'名前を探す台へ、一枚の名札として渡す'}],
  ['name','探したい波止場',harborNames]],({method,name})=>{
   const original=harborNames[name], input=method==='drop'?original.replaceAll("'",''):original;
   const found=quayList.filter(entry=>entry.name===input);
   return [['探す台が受け取った名前',input],
     ['見つかった波止場',found.length?found[0].name:'名札と同じ名前が見つからない'],
     ['台帳に残る波止場',quayList.length]];
 },[{method:'drop',name:'reed'},{method:'separate',name:'reed'},{method:'separate',name:'north'}]);

const ordering=measurement('同じ名札で探しても、控えを名前順でめくるか番号順でめくるかは変えられます。名前の札と並び順の札を分けて試そう。',
 [['sort','控えをめくる順',{number:'波止場の番号順',name:'書棚の名前順'}],
  ['name','探したい波止場',harborNames]],({sort,name})=>{
   const ordered=[...quayList].sort((a,b)=>sort==='number'?a.number-b.number:(a.name<b.name?-1:1));
   return [['先に確かめる波止場',ordered[0].name],
    ['探した名前',harborNames[name]],['同じ名前の件数',ordered.filter(entry=>entry.name===harborNames[name]).length]];
 },[{sort:'number',name:'reed'},{sort:'name',name:'reed'},{sort:'name',name:'stone'}]);

export const workshopSafeReview={
 'workshop-classify-three-code-review-findings-by-their-defensive-fix':changingConditions([location,retest]),
 'workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed':changingConditions([search,ordering]),
};
