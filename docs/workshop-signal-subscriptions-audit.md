# 北と南の知らせを係に振り分けよう

CS2023 の FPL-Event-Driven を扱う。

## 検証の根拠

既存の EventTarget と受け取り処理を使い、札を送り、受け取りを追加または解除するたびに購読ごとの合計を検証する。板・正の数の選別と合計の順を替えて反例を示す。既存の RxJS 例と対応する有限の模型で、一般的な高階ストリーム、同時処理、配信保証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RxJS fromEvent](https://rxjs.dev/api/index/function/fromEvent)
- [RxJS Subscription](https://rxjs.dev/guide/subscription)
