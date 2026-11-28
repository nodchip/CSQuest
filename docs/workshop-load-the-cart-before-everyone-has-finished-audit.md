# 必要な仕事だけを待って出発できました

CS2023 の PDC-Programs を扱う。積み込みを始める前提と安全に出発する前提を分け、点検が失敗した場合を判断した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 部分順序と合流 | 直接 | 独立した二つの Promise を使い、荷札の確定後、灯りの点検が未完了のまま積み込みが開始され、点検後に出発することを Node.js で検査した。 |
| 中止時の判断 | 直接 | 固定例で成功済みの積み込みの記録を保ち、出発のみ保留する判断を確かめる。 |

固定された前提で選択する教材。任意の並行プログラムの設計、メモリモデル、実行時間、再点検や中止の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
