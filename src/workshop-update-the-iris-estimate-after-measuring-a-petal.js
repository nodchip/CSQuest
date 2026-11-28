function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const irisBayesWorkedExamples={
 actual:step(["5 cm以上という証拠があるとき、virginicaの割合は44/46","virginicaであるときの5 cm以上の割合44/50が答え","全調査の44/100が、そのまま5 cm以上の場合の割合"],0,["証拠に当てはまる46件を分母にし、その中の44件を数えます。","44/50は条件を逆にした、virginicaの中での割合です。","44/100は、同時に二つの条件を満たす全体での割合です。"],{caption:"二種類のアヤメを各50件測った実データ",columns:["花の種類","花弁長が5 cm以上","花弁長が5 cm未満","計"],rows:[["virginica",44,6,50],["versicolor",2,48,50],["両種を足す",46,54,100]]}),
 derive:step(["P(H｜E) は、P(H)とP(E｜H)を掛けてP(E)で割ると求まる","P(H｜E)とP(E｜H)は条件が逆でも必ず等しい","分母は、いつも仮説の割合P(H)を使う"],0,["同時に起こる確率は二つの書き方で等しく、証拠の確率で割ると事後確率を求められます。","アヤメの表で44/46と44/50に分かれることを確かめます。","求めるのは証拠Eが得られた条件での割合です。"],{caption:"二つの条件付き確率から、同時に起こる確率を作る",columns:["条件","同じ同時確率の表し方"],rows:[["仮説Hが真と知ったあと、証拠Eが出る","P(H) × P(E｜H)"],["証拠Eが出たあと、仮説Hが真と知る","P(E) × P(H｜E)"],["証拠の確率が0より大きい","二つを等しくおき、P(E)で割れる"]]}),
 prior:step(["花弁長を測るので、事前の割合が変わっても必ず44/46","5 cm以上なら、生息地にかかわらずvirginicaと断定できる","同じ条件付きの率を仮定しても、証拠を得た場合は88/104。事前の比率が変わると答えも変わる"],2,["44/46は二種を同数選んだ元の標本の値です。","長い花弁のversicolorも記録されています。","条件付きの長さの率と、観測前の二種の割合を合わせるため、事後の割合が変わります。"],{caption:"新しい集団では、仮にvirginicaが全体の20%だとする",columns:["500件で考える","もとの件数","5 cm以上の率をそのまま使う仮定","5 cm以上と見込む件数"],rows:[["virginica",100,"44/50",88],["versicolor",400,"2/50",16],["両種を足す",500,"","104"]]}),
};
