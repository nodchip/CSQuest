# 一つなくなった棚の記録を、残った棚から組み立てる

CS2023 の OS-Faults を扱う。記録を複数台に配置して故障中の作業を助ける。構成が耐えられる故障、必要な容量、復旧するための費用、古い版へ戻れるかを選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 三装置の記録の模型 | 直接 | 1と0の確認が1となる例から一つの消失で候補1通り、二つで2通りを確認する。 |
| 同じ四台を使う三方式 | 代替 | ミラーの組、RAID 5・6のパリティを比較し、容量と障害後に必要な作業を判断する。 |

四台の容量は同一で、他の装置が正しいと仮定した有限模型。実機の速度、別故障による破損、電源断からの回復や構成の操作は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
- [OSTEP RAID](https://pages.cs.wisc.edu/~remzi/OSTEP/file-raid.pdf)
