# ランタンの部品を見つけて探索を終える

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

東の不適合な輪を調べ、西の候補を採用して残る二人に合図を送る。別の場面で合図直後と道具返却後の報告を比べる。共有帳面への先行書き込みが取り消されないことと、採用する候補を確定してから書く場合を比較する。固定された活動と観察用の模型であり、協調的停止のプログラム作成や任意の外部変更の復旧は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Nodeで中止と後片づけ | 代替 | Promise.any で固定の正解を受け、AbortController で残り2活動に知らせ、allSettled が戻るまで片づけの完了を待つことを検査した。 |

固定の探索と協調的に停止する処理。任意の参照・例外・競合、外部への変更を取り消す実装、セキュリティ側面の全て、コード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [DOM AbortController](https://dom.spec.whatwg.org/#interface-abortcontroller)
- [ECMAScript Promise.any](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.any)
