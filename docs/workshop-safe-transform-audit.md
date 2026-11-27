# 変身しても型が保たれる理由を組む

CS2023 の FPL-Types を扱う。二種の型を持つ小言語で正常な二手と二つの故障を比較し、進行と保存を型付けの形に沿って示す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 値と一手の実例 | 分岐、後続の数値加算、値の形。進行か保存を破る二つの故障 | 既存 safetyStep と safetyStatus |
| 進行と保存の導出 | 数と灯りの値。加算と分岐の根拠に部分式への帰納法を利用。規則ごとに一手の前後を比較 | Software Foundations Types、既存 proofStages |
| 多段の型安全性 | 初期の閉じた式、その型の保存を各手に適用し、到達時に進行を適用 | Software Foundations の soundness |

対象は数型・灯り型、1を足す操作、分岐の固定した閉じた式。証明の根拠を選んでつなげる代替評価であり、独力の証明・一般の言語・停止性・証明支援系での形式化は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations Type Systems](https://softwarefoundations.cis.upenn.edu/plf-current/Types.html)
- [Software Foundations Properties of STLC](https://softwarefoundations.cis.upenn.edu/plf-current/StlcProp.html)
