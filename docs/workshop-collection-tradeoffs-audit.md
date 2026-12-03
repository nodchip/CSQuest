# 棚の目印をたどり、箱を片付けよう

CS2023 の FPL-Translation を扱う。

## 検証の根拠

既存の探索と参照カウントの関数で、棚の入替えと入口を外す操作の結果を求める。作業量を7手とした模型で回収間隔を計算する。実行環境のガベージコレクターの時間は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [V8 Orinoco Trash Talk](https://v8.dev/blog/trash-talk)
- [V8 Concurrent Marking](https://v8.dev/blog/concurrent-marking)
- [Java Virtual Machine Specification Heap](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5.3)
