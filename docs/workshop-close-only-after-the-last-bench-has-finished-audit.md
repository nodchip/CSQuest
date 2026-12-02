# 最後の台が片づいてから工房を閉める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

三つの作業の終了時刻を進め、全ての作業と片づけが済むまで閉められないことを確認する。台車の失敗通知とその後の片づけを読み分け、他の台の結果も待つ。中間点検の合流と最終終了の条件は別々に計算する。無限に終了しない作業、中止、実コードの記述は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 終了の同期 | 代替 | Node の Promise.allSettled と各活動の後片づけを検査。AとBが片づいた時に終了せず、Cの終了後に成功・失敗をまとめて判定した。 |

固定三活動。実コードの記述、無限に終わらない活動、失敗の再試行と中止、強制終了や一般の同期保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.allSettled](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.allsettled)

原典の同じ2項目は、港の合流とバリアの依頼で検証済み。工房では一つの仕事が失敗した後の終了と片づけを追加で確認する。 [港の検証記録](endgame-cooperation-audit.md)
