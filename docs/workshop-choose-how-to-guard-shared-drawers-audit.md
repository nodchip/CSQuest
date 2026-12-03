# 引き出しごとに鍵を分ける

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 鍵の範囲 | 既存の模型で条件を変える。別々の引き出しで共通鍵4刻、個別鍵2刻。同じ引き出しではどちらも4刻。 |
| 複数鍵 | 既存の模型で違う順から鍵を借りると二人とも待つ。同じ順なら先の職人が返した鍵を借りて次の職人も終えられる。 |
| 札が戻る | ABA模型を一手ずつ動かす。月の札だけを照合すると外した星の札が先頭になる。更新番号も照合すると古い控えで書き替えず、読み直した控えで更新する。 |
| 外した札 | 既存の回収模型で、札を山から外すことと、使い終わって片付けることを分ける。目印がある間は片付けを待ち、読み手が消したら片付ける。 |

短い履歴と模型で確認する。実機のメモリ順序、任意のロックフリー実装の証明、実OSでの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Michael and Scott, Concurrent Queue Algorithms](https://doi.org/10.1145/248052.248106)
- [IBM Research, Hazard pointers](https://research.ibm.com/publications/hazard-pointers-safe-memory-reclamation-for-lock-free-objects)
