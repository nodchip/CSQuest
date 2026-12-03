# 二人が増やした数を帳面に残そう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 一人ごとの状態 | 東だけが読む順と西だけが読む順で、同じ帳面と各作業の控えが別に変わることを調べる。 |
| 更新の順 | 初めの4を二人とも読んで書くと5、一人ずつその場で足すと6になる。 |
| 完了待ち | 片方の完了で5000、両方の完了で10000になる模型。Node の2ワーカーで各5000回の Atomics.add、合計10000、両方の完了フラグを再確認した。 |
| 応用 | 四枚ずつ別の束に同じ演算を行い、共有の帳面に数を保ってから、両方の仕上がり八枚と照合する。 |

教示用の順番と共有メモリの有限例。物理コアの割当、任意のメモリ順序や整合プロトコル、実測の速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
