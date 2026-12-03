# 二つの炉で戸棚と注文札を使う

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 鍵の取得 | 既存のスピンロック模型を操作。一度ずつ空きを見てから札を立てると二人が入る。空きを見て札を立てる操作をまとめると、二人目は先に入った人が出るまで待つ。 |
| 待ち方 | 一刻と四刻の待ちで、毎刻確認する場合と別の作業をする場合を比較する。本模型では後者に一刻の呼び戻し時間を置く。 |
| 注文の印 | 既存の再入模型で、共通札では赤い注文に青い印を返してしまう。注文ごとの札では両方に正しい印を返す。 |
| 引き継ぎ | 札を書く順番と、鍵を返す順番を変えて次の係が読む札を比べる。鐘の注文が同じ鍵を待つと引き継ぎが止まり、後に回すと新しい札を読める。 |

模型の値と操作順を評価する。CPUごとの命令やメモリバリアの実装、任意の関数の再入可能性、実機性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Spinlocks](https://docs.kernel.org/locking/spinlocks.html)
- [Linux kernel memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html)
