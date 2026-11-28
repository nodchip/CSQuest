# 古い工房と新しい工房で、機械の仕事を分ける

CS2023 の OS-Principles を扱う。需要が変わると、処理順を決めるOSと、特権・計時・番地変換を支えるハードウェアの分担も変わる。IBMの例はその変化の一つ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| OSとハードウェアの分担 | 代替 | バッチ処理から入出力待ちを重ねる多重プログラミング、時分割、動的アドレス変換、仮想化、装置記憶保護の役割を対応づける。 |
| 資料の照合 | 直接 | IBMの1966年TSS技術資料、VM/370開発経緯、IBMの仮想記憶告知資料を照合する。 |

機種の例を資料で追い、現在の機能との違いを選択で説明する。実機の再現、全OSの統一的な年代順、性能測定、設計や改造の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM TSS Preliminary Technical Summary](https://bitsavers.trailing-edge.com/pdf/ibm/360/tss/GC20-1647-0_Time_Sharing_System_Preliminary_Technical_Summary_1966.pdf)
- [IBM Virtual Storage Announcement](https://www.ibm.com/support/pages/zvm/history/50th/370inews.pdf)
- [The Origin of the VM/370 Time-Sharing System](https://www.ibm.com/support/pages/zvm/history/50th/vm370ori.pdf)
- [Linux kernel IOMMU API](https://docs.kernel.org/driver-api/iommu.html)
