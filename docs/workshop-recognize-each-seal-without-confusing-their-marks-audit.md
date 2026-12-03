# 工房の石を似た紋章から見分けよう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 信頼の起点 | 固定の番人の記録と部品の版を照合し、自分で付けた印との扱いを分ける。 |
| 測定の違い | 既存のpufDistanceで八つの印から差を計算。 |
| 二種類の誤り | 五件で許容数に応じた誤拒否、誤受入れを集計する。 |
| 再検査 | 二件を追加して判定し、同じ決まりでも誤受入れが変わることを確認。 |

固定条件の模型。実際のPUFの分布、個体の保証、初期登録に必要な検証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
- [NIST Physical Measurements, SP1278](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=934744)
