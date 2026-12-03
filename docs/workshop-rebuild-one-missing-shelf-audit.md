# 残った札から棚の記録を戻そう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 控えの置き場所 | 同じ蔵と別の蔵、前の版を残す控えで、棚を失う場合と誤った更新を比べる。 |
| 確認札 | 既存の排他的論理和の模型で、記録が一枚失われた場合と確認札が失われた場合を解く。記録二枚の消失では両候補を組み立て、同じ条件に合うと確かめる。 |
| 四台で使う容量 | 二組のミラー、RAID 5・6に同じ故障を与え、同じ組・別の組を失った場合と容量を比べる。 |
| 以前の版 | 誤った更新が両方へ保存された場合に、別に置いた前の版を読み出せるか試す。 |

故障した装置は特定でき、残ったデータは正しいと仮定する模型。実機の速度、構成や復旧手順、無通知の破損は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
- [OSTEP RAID](https://pages.cs.wisc.edu/~remzi/OSTEP/file-raid.pdf)
