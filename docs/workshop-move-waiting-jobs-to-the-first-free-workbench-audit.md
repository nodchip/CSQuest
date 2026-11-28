# 空いている台へ仕事を移し、期限のある札も間に合いました

CS2023 の PDC-Algorithms を扱う。使っていない台で残る仕事を引き受け、期限と引継ぎに必要な資源を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二台のスケジュール | 直接 | 固定は左6+1+1と右1で全体8。右が残る二件を引き受けるとmax(6,1+1+1)=6。DをCより先にすると、Dは刻み2に終わる。 |

移動の費用0の固定時間模型。実際のワークスティーリング、ハードリアルタイム性、資源の共有制御・伸縮、通信障害とOSスケジュールは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blumofe and Leiserson Scheduling Multithreaded Computations by Work Stealing](https://www.cs.cmu.edu/~15210/papers/steal.pdf)
