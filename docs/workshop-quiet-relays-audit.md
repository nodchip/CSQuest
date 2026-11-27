# 返事を待つ作業が終わったか確かめる

CS2023 の FPL-Parallel を扱う。停止・損失・遅れで同じ時刻まで返事を観察できない場合を区別する。係の作業と移動中の仕事を数え、待ちと中止を含めて終了条件を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 停止・損失・遅れ | 初めはすべて返事なし。遅れの場合だけ後で届く | 固定の故障モデルと、Nodeで保留の応答が後から完了する例 |
| 終了判定 | 手元が空でも、移動中や作業中なら終了しない | 二つの係と一つの移動中ジョブを順に進める実行 |
| 中止と待ち | 止める要求と終了確認を分ける。互いに待つ場合は終わっていない | Node AbortSignal と finally の片付け、固定の待ち状態 |

入ってくる仕事が有限で、各時点の状態を観察できる固定例。現実の分散スナップショット、耐障害の終了検出、任意の停止判定や時間制約は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM AbortSignal](https://dom.spec.whatwg.org/#interface-abortsignal)
