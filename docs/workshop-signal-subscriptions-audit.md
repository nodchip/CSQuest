# 届く知らせを選んで板の合計を更新する

CS2023 の FPL-Event-Driven を扱う。イベント、変換、選別、集計、解除の取り決めを組み、RxJS と同じ通知列で購読ごとの合計を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 仕組みの役割 | 発生源、利用者の登録、変換・選別、解除を構成 | ゲーム内の固定の EventTarget と登録処理 |
| RxJS の演算子 | fromEvent、map、filter、scan で北と南の通知を選ぶ | 実際の RxJS と Node EventTarget で実行 |
| 購読の有効期間 | 最初の北2→3、南3、後で始めた北1→5。解除された最初の北には4が届かない | RxJS で同じ通知順と解除を実行、ゲームは依存を追加せず同じ条件を再現 |

固定の観測と購読の定義を代替評価する。汎用 RxJS アプリの記述、任意の反応型フレームワークの実装、非同期スケジューラ・再生・エラーと完了の全規則は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RxJS fromEvent](https://rxjs.dev/api/index/function/fromEvent)
- [RxJS Subscription](https://rxjs.dev/guide/subscription)
