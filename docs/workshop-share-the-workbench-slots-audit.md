# 空いた作業台を次の人に渡す

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 一冊の台帳 | 鍵を取ってから記入し、返す。東が鍵を持つ間は西が待ち、返却後に西も追記できる。 |
| 二つの台 | 二人が借りると空きは0。三人目は待ち、先の一人が返した台は再度借りられる。PythonのBoundedSemaphore(2)で対応する挙動を確認する。 |
| 棚の知らせ | 既存の条件模型を操作する。一つ目の記録を先に東が取ると、同じ知らせを受けた西は鍵を取り直して棚を調べ、まだ空なら再び待つ。二つ目は西が取る。 |
| 残数の更新 | 確認と引き渡しを分けると一台を二人に貸す。確認から残数の変更までを鍵で守ると、西は空くまで鍵を返して待てる。返却で残数を増やして知らせ、次の貸出が成立する。 |

ゲームは有限の手順で状態を追う模型。Pythonの条件待ちとの照合を行う。OS内部の実装、任意のコードの正しさ、待ち手が選ばれる順序や性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading Semaphore and Condition](https://docs.python.org/3/library/threading.html)
- [OSTEP Semaphores](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf)
- [OSTEP Condition Variables](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf)
