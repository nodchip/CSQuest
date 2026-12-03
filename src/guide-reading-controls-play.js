import { changingConditions, measurement } from './workshop-measurements.js';

const rules={
 seal:['買った人の札で開ける','札を照合できる時だけ開く','窓口が止まると正しく買った人も開けない'],
 mark:['渡した本の写しに小さな印を残す','どの写しを渡したか調べられる','印だけで誰が本を配ったかまでは分からない'],
 copy:['手元の写しを町の決まりの範囲で作る','写せる量を限る','字を大きくした控えや保存用の写しも使えないことがある'],
 town:['契約した町でだけ開く','町ごとの利用範囲に合わせる','旅に出ると、買った本が開けないことがある'],
};
const effects=measurement('新しい本を配ります。誰が開けるか、写しの印、写せる量、使える町を変えると、どんな時に本が読めなくなるか調べよう。',
 [['rule','本に付けた決まり',Object.fromEntries(Object.entries(rules).map(([key,[label]])=>[key,label]))]],
 ({rule})=>[['決まりがすること',rules[rule][1]],['困ること',rules[rule][2]]],
 Object.keys(rules).map(rule=>({rule})));
const marks=measurement('返された写しに持ち主の印がありました。持ち主から本を借りていた人がいるか、受け渡しの控えを調べよう。',
 [['record','手元にあるもの',{mark:'本に付いた印だけ',handoff:'持ち主が別の人へ貸した控えもある',disputed:'印の対応が間違っていたと知らせが届いた'}]],
 ({record})=>[['分かったこと',{mark:'最初にどの写しを渡したかの手がかり',handoff:'貸した相手も読めた。誰が写したかはまだ分からない',
  disputed:'印の付け方と控えを照らし、読む人に確認できる窓口を案内する'}[record]]],
 [{record:'mark'},{record:'handoff'},{record:'disputed'}]);
const audiences={
 maker:['本を作った人','許した範囲で配り、勝手に渡された時の連絡先を決める'],
 reader:['買って旅先で読む人','別の板でも読み続けられるか、困った時の窓口を調べる'],
 library:['書庫で保存する係','貸出や保存に許された控えと、読みやすい版を調べる'],
};
const parties=measurement('作者、旅をする読み手、書庫が、本をどう使いたいか話しました。三つの希望と、読めない時の対処を比べよう。',
 [['wish','希望を話した人',Object.fromEntries(Object.entries(audiences).map(([key,[label]])=>[key,label]))]],
 ({wish})=>[['確認すること',audiences[wish][1]]],Object.keys(audiences).map(wish=>({wish})));
const keeper={
 closed:['板の作り方を工房の中だけで保つ','作り方は外に出ない。閉めた後に誰が直すかは別に確認する'],
 caretaker:['閉める時は約束した工房が修理と読める版を引き継ぐ','読み続ける手段と、困った時の窓口がある'],
 open:['板の作り方だけを公開し、今後の修理の担当は決めない','作り方を読めても、読めなくなった本を直す人は決まらない'],
};
const maintenance=measurement('本を開く板を作った工房が、来年で店じまいします。作り方を見せることと、誰が読める版を保つかを分けて確かめよう。',
 [['promise','工房が出した札',Object.fromEntries(Object.entries(keeper).map(([key,[label]])=>[key,label]))]],
 ({promise})=>[['工房が閉めた後',keeper[promise][1]]],Object.keys(keeper).map(promise=>({promise})));
const permissions={
 text:['短い一節を紹介する許し','一節の紹介を認めている。別の板で開けるかは別に聞く'],
 format:['書庫に大きい字の版を用意する許し','指定された版を誰に渡せるか、対象と期間を確かめる'],
 other:['隣町にある別の本の許し','今読めない本も対象になるか、その町の決まりと札を読む'],
};
const scope=measurement('短い文章を紹介する許しと、読みやすい版を届ける許しが届きました。どの本に、どんな使い方ができるか分けて調べよう。',
 [['permit','許しの札',Object.fromEntries(Object.entries(permissions).map(([key,[label]])=>[key,label]))]],
 ({permit})=>[['どこまで使えるか',permissions[permit][1]]],Object.keys(permissions).map(permit=>({permit})));
const answers={
 one:['買った人が旅先の板で本を開けない','渡した工房に、旅先で読める版と条件を確認する'],
 large:['書庫で大きい字の版が必要','書庫が用意できる版と、受け取れる人を確認する'],
 outage:['案内の窓口が閉じて買った本を開けない','続けて読める版と、受け付ける係を探す'],
};
const respond=measurement('本が読めないという相談が三件届きました。読める版を頼む人と、何を確かめて渡せるかを選ぼう。',
 [['case','読者からの相談',Object.fromEntries(Object.entries(answers).map(([key,[label]])=>[key,label]))]],
 ({case:kind})=>[['書庫がすること',answers[kind][1]]],Object.keys(answers).map(kind=>({case:kind})));

export const guideReadingControlsPlay={
 'guide-reading-controls':changingConditions([effects,marks,parties,maintenance,scope,respond]),
};
