# 違う板を三つの工程に流し、同じ拍に作業する

CS2023 の SF-Overview を扱う。各工程1拍、準備や転送の費用がないとする。命令の依存は既存の158番の命令模型を実行して得た記録を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 工程を重ねる | 直接 | 三段階の重なりと4枚の終了時刻を選び、最初の一枚の時間と流れの速さを区別する。 |
| 命令の依存 | 直接 | 既存の命令模型を完走し、対策なしの青1、待ちと転送の青3、4/5/4拍を検査する。 |

小さな固定模型で、命令の値の依存と一つの遅い工程を調べる。実際のプロセッサの周期、分岐予測、キャッシュや複数の発行方式を測る体験は含めない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 3410 Pipelining and Performance](https://courses.cs.cornell.edu/cs3410/2026sp/notes/pipelining.html)
