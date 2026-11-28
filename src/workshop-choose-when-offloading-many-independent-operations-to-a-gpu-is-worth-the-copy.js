function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const embeddedGpuOffload={
 observe:step(["少ない場合はCPU、多い場合は合計2.4msのGPU案がこの条件では速い","GPUの計算は0.4msなので、どちらの大きさでも残りの時間を数えず選ぶ","多い色のCPUが4msなので、どの装置でもGPU案の全時間は4msを必ず越える"],0,["処理の速さだけでなく移動、開始、完了を確認する時間を足します。","小さい仕事では準備が支配することがあります。","実行する構成とデータの量で決まります。"],{caption:"この模型の処理時間",columns:["規模","CPUだけ","GPUに渡して受け取る"],rows:[["少ない色","0.10ms","合計2.0ms"],["多い色","4.0ms","渡す1.2ms＋計算0.4ms＋受取0.8ms"],["依存","後の表示は、処理完了を確認してから結果を使う","転送・待ちが必要"]]}),
 review:step(["提出した時点で、全部の結果がいつも完成したと判断する","GPUがあるので、CPUは入力の形や結果の所を決める必要がない","CPUが入出力と依存を指定し、終わった時点で結果を使う"],2,["提出と完了は違う時点です。","入力と出力をどこに置くかを決めます。","APIはCPU側の準備と並列処理、受け取りの手順をつなぎます。"],{caption:"処理の入出力",columns:["手順","確認"],rows:[["入力と出力","決めたデータの構造、使う領域、種類を登録"],["実行","どのデータの組に同じ処理を行うか、必要な依存を指定"],["完了","実行が終わり、読み出せると確認する"]]}),
};
