# 二人の荷を一つの台帳に数える

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 読み取りと書き込み | 二人とも4を控えたあとで書くと、両方が5を書き、一個分が消える。一人ずつ読み書きすると6になる。 |
| 一回の加算 | 二人がその場で現在の数に1を加え、4→5→6になる。Node.js Workerの例との対応は解説に掲載する。 |
| 鍵を預かる範囲 | 書くときだけ鍵を預かると、古い数から書く問題が残る。読む前から預けると、別の受付は待ち、読み直してから6を書ける。 |
| 鐘と別の机 | 中断した受付が持つ鍵をその場で待つと進めない。鐘の対応を後に回せば二件とも記せる。鐘を止めるだけでは隣の机からの書き込みを防げず、共用の鍵を使うと順に記せる。 |

模型が示す順番は競合の一例。任意のコードの正しさ、実機の順序や性能、OSの割込み処理の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [Linux kernel Locking](https://docs.kernel.org/kernel-hacking/locking.html)
- [Linux kernel Spinlocks](https://docs.kernel.org/locking/spinlocks.html)
