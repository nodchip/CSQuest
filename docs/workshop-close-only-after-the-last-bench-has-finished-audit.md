# 三つの仕事が終わってから工房を閉じられました

CS2023 の PDC-Coordination を扱う。全員の完了まで待ち、一人が失敗した場合にも全体の終了を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 終了の同期 | 代替 | Node の Promise.allSettled と各活動の後片づけを検査。AとBが片づいた時に終了せず、Cの終了後に成功・失敗をまとめて判定した。 |

固定三活動。実コードの記述、無限に終わらない活動、失敗の再試行と中止、強制終了や一般の同期保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.allSettled](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.allsettled)

原典の同じ2項目は、港の合流とバリアの依頼で検証済み。工房では一つの仕事が失敗した後の終了と片づけを追加で確認する。 [港の検証記録](endgame-cooperation-audit.md)
