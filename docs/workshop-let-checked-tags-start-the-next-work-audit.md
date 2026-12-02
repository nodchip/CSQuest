# 点検を終えた荷札を届ける

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

合図の受取準備と二つの独立した点検を操作する。南の点検だけが完了した時点では依存先を開始せず、北も終わってから二枚を渡す。後続の二つの配達が両方終わってから窓を閉める。実コードや失敗後の継続は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 合流と通知による継続 | 代替 | Node Promise.all と EventEmitter の固定実装で、Bが先に終わっても通知されず、Aも完了すると A/B の二件を処理することを確認した。 |

固定二段階のゲームとNode実行の確認。失敗した継続のやり直し、取り逃がしたイベント、任意入力、実装の評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
- [Node.js events](https://nodejs.org/api/events.html)
