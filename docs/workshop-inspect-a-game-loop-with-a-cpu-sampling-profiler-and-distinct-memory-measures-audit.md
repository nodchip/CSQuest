# 遊びが重いとき、計算の場所と使うメモリを別々に調べよう

CS2023 の SPD-Game を扱う。工房は時間を調べた記録と配列の容量を持ち帰り、調べていない範囲も残しました。

## 検証の根拠

- 使う言語、確認と運用。間違う条件で止める／対象言語に合うデバッガーと実行時の状態、時間や記憶を調べる／CPUサンプル、割当やメモリの内訳を見る道具、違う機器と素材／開発キットやエミュレーター、画像なども扱う版管理。
- Inspector の記録とメモリ。CPUの観測／実行中の一定間隔で記録したサンプルの結果。関数の呼出し全件の数ではない、幾何の配列／座標の要素から32,768バイトを実際に照合、ヒープ全体／プロセス全体の値。座標の配列のバイト数と同じ意味ではない。
- Node Inspectorで固定の処理を15周記録してCPUサンプル55件（壁時計で約58.1ms）。実行を別に確認したallPairsの名前は採取結果に個別には出なかった。座標配列は32,768バイト。プロセスのheapUsedは観測時6,252,808バイト。

Node Inspectorの実CPUプロファイルと小さい固定配列の計測です。別のゲーム全体、GPUの計測、実機の最悪時間やメモリの上限は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Inspector](https://nodejs.org/api/inspector.html)
- [Node.js process.memoryUsage](https://nodejs.org/api/process.html#processmemoryusage)
