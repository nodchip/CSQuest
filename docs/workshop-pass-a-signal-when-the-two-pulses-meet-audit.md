# 二つの合図が近いときに灯火を返そう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 発火の間隔 | 毎刻の減衰と届いた値を計算し、1.125と0.84375から発火を判定。 |
| 伝搬 | AとBの出力に遅延を加え、Cの到着・発火を追う。 |
| イベント | 8刻の確認24回と入力・伝搬の到着6件を数える。 |
| 強さ | 弱い、近い場合だけ発火する、一つだけでも発火する入力を比較。 |

固定した活性化の模型。ニューロモルフィック実機の測定や自分でネットワークを学習させる技能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Davies et al., Loihi neuromorphic processor](https://doi.org/10.1109/MM.2018.112130359)
- [Brian 2 leaky integrate-and-fire models](https://brian2.readthedocs.io/en/latest/introduction/brian1_to_2/library.html)
