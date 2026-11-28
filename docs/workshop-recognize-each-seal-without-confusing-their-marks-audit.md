# 工房に戻った印を照合できました

CS2023 の AR-Security を扱う。初めに保護する仕組みを決め、同じ装置を別の装置と混同しないため、登録と再測定を使った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 五つの固定応答を照合 | 直接 | 8ビットの固定応答をPythonで比較。違いの数0、1、3、2、8と、許容0～3での誤拒否・誤受入れの件数(2,0)、(1,0)、(1,1)、(0,1)を独立確認した。 |
| 起点と照合の役割 | 代替 | 信頼する最初の検証器、起動部品の測定、個体固有の応答と登録の役割を選択で区別する。 |

5件・8ビットの測定模型。実機の物理応答、温度や寿命による分布、鍵抽出・複製困難性の評価、任意手順の実装・自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
- [NIST Physical Measurements, SP1278](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=934744)
