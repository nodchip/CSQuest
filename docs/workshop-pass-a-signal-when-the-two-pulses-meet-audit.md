# 三つの灯りが時を合わせました

CS2023 の AR-Heterogeneity を扱う。近くに届いた信号を足して次へ送る動きをたどり、刻ごとの確認と届いた信号の数を比較できた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 時間と発火を照合する | 直接 | 逐次の減衰と到着をPython有理数で検証した。0・1刻の組は1刻発火、0・3刻では3刻の値が27/32で発火なし。二素子からCへの到着は2・3刻で、Cは3刻発火。 |
| まばらな信号を使う条件を考える | 代替 | 外部入力4件と素子間2件の到着を、三素子×八刻の確認24回と区別し、新しい用途で待ち、出力、通信を測る条件を選ぶ。 |

離散時間・固定重み・三素子までの模型。実機の消費、正確な神経細胞の挙動、訓練、アナログ回路、用途ごとの優位性を評価していない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Davies et al., Loihi neuromorphic processor](https://doi.org/10.1109/MM.2018.112130359)
- [Brian 2 leaky integrate-and-fire models](https://brian2.readthedocs.io/en/latest/introduction/brian1_to_2/library.html)
