# 隣の灯りの色に合わせて、くじから次の色を引けました

CS2023 の AI-Probability を扱う。無向の重みを確率にし、現在の隣から一つずつ値を引き直した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの灯りの無向モデル | 固定例 | 同色の重み3、異色の重み1で全体は8。左が1になる確率は右0なら1/4、右1なら3/4。0.20、0.90を順に使った直後は(1,0)。 |

二変数の小模型。実際の混合時間、一般のサンプラーの設計、パラメーター学習や自由な数式は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Probability 対応表](coverage-ai-probability.md)
- [Geman と Geman の原論文](https://doi.org/10.1109/TPAMI.1984.4767596)
