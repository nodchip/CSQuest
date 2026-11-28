# 記録庫から小さな合計が届きました

CS2023 の AR-Heterogeneity を扱う。値を使う場所を記録の近くへ移して、同じ答えと移動量を比較し、役に立つ条件を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 合計と転送量を照合する | 直接 | Pythonで0～100を繰り返す65,536件を一括と64区画で足し、3,276,228を両方で確認した。値と部分和を4バイトで数え、262,144対256バイト。 |
| 利点と欠点を挙げる | 代替 | 記録の近くの処理と配列内での処理を区別し、結果の大きさ、対応演算、同期、準備・通信・時間を固定選択から組み合わせる。 |

データと通信量を確かめたホスト側の模型。UPMEMやHBM-PIMの実機、制御通信の量、近接計算の消費エネルギー、自由な記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gómez-Luna et al., UPMEM experimental analysis](https://arxiv.org/abs/2105.03814)
- [Samsung HBM-PIM memory architecture](https://news.samsung.com/global/samsung-develops-industrys-first-high-bandwidth-memory-with-ai-processing-power)
