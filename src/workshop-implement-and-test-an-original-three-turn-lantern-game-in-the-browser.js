function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const threeTurnLanternPrototype={
 observe:step(["三手を使い、東・西が点くので達成する","東を二度選ぶと、東の灯りが必ず消えるので達成できない","同じ灯りを選んだ分は必ず手数から消し、二手で終わる"],0,["仕様どおりに、同じ灯りを選んだ場合も手を使います。両方が点けば達成です。","一度点いた灯りは、この規則では消えません。","同じ操作は重ねて手を使います。"],{caption:"短い遊びの仕様",columns:["操作や結果","この模型の決まり"],rows:[["東または西","その灯りを点ける。一度点いた灯りを選んでも一手使う"],["待つ","一手使い、変化なし"],["結果","三手以内に二つ点けば達成。三手で点かなければ時間切れ"]]}),
 review:step(["文章を訳してからルールが動かなくても、同じビルドとして配る","まず仕様を選んだ場面で試し、直した後に別の画面や言語・通信も該当する条件で確認する","一度勝ったので、負けてからの再開や別の入力は確認しない"],1,["違う表現でも同じ遊びが成り立つことを確認します。","試作と繰返しの試験で遊びを確かめ、配る形や移植で変わる条件を検査します。","勝ち以外の状態とやり直しも仕様に含まれます。"],{caption:"試作から使える形へ",columns:["段階","確かめること"],rows:[["遊べる試作","勝つ・時間切れ・最初から再開を試す"],["ビルドと移植","配る形を作り、別の画面や入力と性能も比べる"],["別の言語・通信","訳した表示と手順、遠隔で使う場合の失敗と同期を必要に応じて確認"]]}),
};
export const lanternChoices={east:'東の灯りを点ける',west:'西の灯りを点ける',wait:'一手待つ'};
export const startingLanternGame={turns:0,east:false,west:false,result:'playing'};

export function playLanternTurn(state,choice){
 return playLanternTurnWithLimit(state,choice,3);
}

export function playLanternTurnWithLimit(state,choice,limit){
 if(state.result!=='playing'||!Object.hasOwn(lanternChoices,choice))return state;
 const turns=state.turns+1;
 const east=state.east||choice==='east';
 const west=state.west||choice==='west';
 const result=east&&west?'complete':turns===limit?'expired':'playing';
 return {turns,east,west,result};
}
