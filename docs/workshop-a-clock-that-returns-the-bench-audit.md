# 時計の合図で作業台を交代しよう

CS2023 の OS-Principles を扱う。

## 検証の根拠

一件ずつまたはまとめて順番に処理する場合と、待ち時間に別の仕事を入れる場合を比較する。時計の合図で管理役に交代を任せる場合を一拍ずつ確認する。同じ札を使っても道具ごとに別の引き出しを割り当てる模型を試し、台の数と作業の依存関係を比較する。固定の模型で、実機の性能や任意のスケジューラ実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM TSS Preliminary Technical Summary](https://bitsavers.trailing-edge.com/pdf/ibm/360/tss/GC20-1647-0_Time_Sharing_System_Preliminary_Technical_Summary_1966.pdf)
- [IBM Virtual Storage Announcement](https://www.ibm.com/support/pages/zvm/history/50th/370inews.pdf)
- [The Origin of the VM/370 Time-Sharing System](https://www.ibm.com/support/pages/zvm/history/50th/vm370ori.pdf)
- [Linux kernel IOMMU API](https://docs.kernel.org/driver-api/iommu.html)
