# 便に何件ずつ積むかを決める

CS2023 の FPL-Parallel を扱う。伝送の固定費用とデータ量、最初と最後の時間、作業単位の費用と負荷の偏りを比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 包む件数 | 8、2、1往復で同じ1から8を送り、確認の合計は36 | 実際の Node Worker のメッセージ往復を数えた |
| 固定費用の模型 | 固定3と各件1。最初は4、7、11、最後は32、14、11 | 固定の時間模型を計算。実測時刻とは区別 |
| 重い作業の偏り | 一、二、四、八件の作業は17、14、16、20。準備費用2と二人の終了時刻を追う | 固定の順番で空いた方へ仕事を割り当てる模型 |

実行した通信では往復数と中身を照合する。時間は簡略化した仮定の計算で、実ネットワーク・CPUの速度や一般の最適な粒度は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
