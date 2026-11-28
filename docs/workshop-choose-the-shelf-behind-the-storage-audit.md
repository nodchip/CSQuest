# 記録の種類に合わせ、どの棚のどこへ届くか調べる

CS2023 の OS-Devices を扱う。磁気ディスクとSSDでは、位置決め、待ち、記録の更新と消去が異なる。OSが見せる仮想装置の番号は、物理装置の別の範囲に対応する場合がある。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 磁気とフラッシュの試行 | 直接 | 既存の例で磁気の費用254対144、フラッシュ40対40を再現。二つの書込みと一つの有効ページの移動を既存模型で数える。 |
| 物理と仮想 | 直接 | 既存の仮想装置の模型でA0は元0、B0は元4、A4は範囲外。資料に基づき、一つの元の装置への依存を選ぶ。 |
| 記憶装置の歴史 | 代替 | IBMの資料とフラッシュ技術資料を合わせ、順番に読む媒体から位置を選ぶ装置と、後のフラッシュの管理の違いを扱う。 |

時間と更新は有限の模型。実機の回転・内部並列性・SSDの性能・故障時の復旧や、仮想装置の実際の管理と設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM RAMAC](https://www.ibm.com/history/ramac)
- [OSTEP Flash-based SSDs](https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf)
- [Linux dm-linear](https://docs.kernel.org/admin-guide/device-mapper/linear.html)
