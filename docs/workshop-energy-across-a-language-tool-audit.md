# 作ってから何度も使う道具の電力を考える

CS2023 の FPL-Design を扱う。準備と実行を含むエネルギーを回数で比較し、電力の排出係数と測定の境界に応じて設計を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 準備と実行 | 各1回では34対46 J、実行10回では160対100 J | 固定の仮定から計算し、実測の時間と区別 |
| 電力と排出量 | 100 Jで、供給1 kWh当たり360 gと90 gの場合を比較 | 0.0100 g、0.0025 gへ換算 |
| 設計 | 結果を保ち重複を減らし、比較範囲を記録 | 反復と部品の例。[エネルギーと処理の関係](workshop-energy-balance-audit.md)も照合 |

仮定した電力・時間・エネルギーの比較。実機のワット測定、電力供給の現在の数値、製造込みの算定、実在言語の一般順位は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Green Software Foundation, Software Carbon Intensity](https://sci.greensoftware.foundation/)
