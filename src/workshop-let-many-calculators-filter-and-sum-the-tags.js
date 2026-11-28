function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const parallelSelectionAndSum={
 scalar:step(["19","38","36"],1,["19は二倍する前の合計です。","選択、変換、集約を順に行って38を得られました。","8、14、16の合計を確かめます。"],{caption:"荷の札から四以上だけを選び、二倍して足す",columns:["段階","札"],rows:[["入力","−2、1、4、7、8"],["選択後","4、7、8"],["二倍","8、14、16"]]}),
 lanes:step(["選ばなかった札も値をそのまま足す","範囲外の枠も、となりの札を読む","札ごとに条件を見て、選んだ結果だけを小計する"],2,["選ばなかった札は加算に含めません。","範囲外には札がありません。","条件が合わない札や空いた枠を除いて、小計できました。"],{caption:"同じ命令で複数の札を処理する時",columns:["札","選ばれるか","寄与"],rows:[["1","選ばれない","0"],["4","選ばれる","8"],["7","選ばれる","14"],["範囲外","札がない","0"]]}),
 reduce:step(["GPUの小計をCPUで足して、300になるか照合する","一番大きい小計140を答えとする","三組で同時に集計するので、CPUの結果を必ず上回る"],0,["三つの小計をまとめ、CPUと同じ300を確認できました。","合計には三組の小計が必要です。","並列でも計算する式は同じです。"],{caption:"実機で130枚に同じ処理を行った記録",columns:["担当","小計"],rows:[["GPUの組1","138"],["GPUの組2","140"],["GPUの組3","22"],["検算用CPU","300"]]}),
};
