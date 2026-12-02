# 空いた台で待っている仕事を引き受ける

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

左の6刻の仕事と右の1刻の仕事を進め、未着手の1刻の二件を移す場合と移さない場合で全体の完了時刻8・6を照合する。急ぐ荷を先に移すと2刻に間に合う。運び時間を1刻足す条件で、期限を過ぎることと、完了前の台の返却ができないことを確かめる。固定の離散時間の模型で、実際のランタイムや資源管理は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二台のスケジュール | 直接 | 固定は左6+1+1と右1で全体8。右が残る二件を引き受けるとmax(6,1+1+1)=6。DをCより先にすると、Dは刻み2に終わる。 |

移動の費用0の固定時間模型。実際のワークスティーリング、ハードリアルタイム性、資源の共有制御・伸縮、通信障害とOSスケジュールは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blumofe and Leiserson Scheduling Multithreaded Computations by Work Stealing](https://www.cs.cmu.edu/~15210/papers/steal.pdf)
