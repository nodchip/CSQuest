# 入口を通って仕事へ戻る時間を測る

CS2023 の OS-Principles を扱う。モードの切替え、別の作業への交代、再開後の再利用、緩和策による追加の処理に分けて費用を見積もる。緩和策が何を制御するか、どの経路で発生するかはCPU・OSと設定による。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 境界通過の費用と再開 | 直接 | 境界の往復を模型で50刻・38刻と計算。既存のTLB模型でミス3対2、データ再利用を扱う二コア模型で4刻対3刻を照合する。 |
| Spectreへの保護 | 代替 | Linuxの緩和策の資料から、分岐予測の状態の制御とデータ・アドレス変換の再利用を区別し、比較条件を選ぶ。 |

表の費用は模型の値。実機の切替え時間や個々の緩和策の効果は計測せず、グラフから異なるCPUやOSの性能は推定できない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Spectre mitigations](https://docs.kernel.org/admin-guide/hw-vuln/spectre.html)
- [Linux kernel cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
