# 別々の棚の仕事を待たせずに進められました

CS2023 の PDC-Coordination を扱う。鍵の範囲でどの仕事を同時に進められ、どの順序を決める必要があるかを比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定時間と待ちの比較 | 直接 | 作業Aは4、Bは1。共通の鍵でAを先に動かすと両方の終了は刻み5、棚ごとの鍵で独立なら刻み4。模型では鍵の操作や段取りの費用は0。 |

時刻を固定した模型。実機測定、OSスケジューラー、ロック操作の負担、優先度や一般的な性能への外挿は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft mutex properties](https://eel.is/c++draft/thread.mutex.requirements)
