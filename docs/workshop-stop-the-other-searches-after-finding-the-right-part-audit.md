# 部品が見つかり、残る探索を安全に終えられました

CS2023 の PDC-Coordination を扱う。部品の見つかった結果を選び、二人の探索を安全に終えた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Nodeで中止と後片づけ | 代替 | Promise.any で固定の正解を受け、AbortController で残り2活動に知らせ、allSettled が戻るまで片づけの完了を待つことを検査した。 |

固定の探索と協調的に停止する処理。任意の参照・例外・競合、外部への変更を取り消す実装、セキュリティ側面の全て、コード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [DOM AbortController](https://dom.spec.whatwg.org/#interface-abortcontroller)
- [ECMAScript Promise.any](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.any)
