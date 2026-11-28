# 小さな計算板を組み合わせられました

CS2023 の AR-Heterogeneity を扱う。小さなダイを組み合わせる利点と、接続・歩留まり・放熱の負担を条件ごとに選べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 既知良品と組立てを調べる | 直接 | 費用と歩留まりの比をPythonの有理数で照合した。小数第2位まで24.29、17.05、19.54、放熱付き20.68。 |
| 接続と放熱の制約 | 直接 | 遅延5 ns以下、熱い部分85℃以下の模型条件では放熱付き積層のみが両方を満たすと独立照合した。 |
| 試験を選ぶ | 代替 | ダイ単体、接続、実行負荷の順に、故障箇所と測定する量を組み合わせる。 |

費用・合格率・熱・遅延は設計比較用の数値。接続プロトコル、製造、信号品質・実温度や市場価格、歩留まり間の相関やリワークは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCIe Consortium Specifications](https://www.uciexpress.org/specifications)
- [TSMC SoIC 3D integration](https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/SoIC_inDepth.htm)
- [Intel Advanced Packaging and Known Good Die](https://www.intel.com/content/www/us/en/foundry/packaging.html)
