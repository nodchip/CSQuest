# よく聞かれる荷の合計を帳面に残そう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 日の範囲 | 配列から前計算し、三範囲で直接の和と差の結果を比較。 |
| 費用 | 問い合わせ数、準備と記憶を模型で比較する。 |
| 更新 | 三日目の変更で後続三欄と、古い・更新済みの答えを照合する。 |

固定の五日分。任意のデータ構造、動的な範囲和、実機の計測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blelloch Prefix Sums and Their Applications](https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf)
