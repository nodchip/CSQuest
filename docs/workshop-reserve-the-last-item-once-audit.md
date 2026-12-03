# 最後の一品を取り置く

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 入荷 | 二人が同じ値を控えてから書く場合と、その場で一つ足す場合を、選んだ順番で実行する。 |
| 最後の一品 | 二人が先に在庫を読んだときに取り置きを二件引き受けて残り−1となる。先に一件を終える順なら、一件だけ受け付ける。 |
| 修正 | 在庫を見る前から同じ鍵を使う。別の試行では、古い控えから更新を試して拒否されたあと、読み直して残り0を確認する。 |
| 順序と境界 | 二人の各手の順序を保つ全6通りを試す。在庫1では別々の確認と減算の4通りが約束を破る。照合する方法では違反がなく、在庫0・2も確かめる。 |

Node.js Worker二つを用い、確認と減算が別なら成功2件・残り−1、比較交換なら成功1件・残り0になることを確認する。自由記述のコードや任意の順序・環境での正しさの証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
