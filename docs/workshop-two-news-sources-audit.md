# 外の鐘と予約の知らせを一つの係へ届ける

CS2023 の FPL-Event-Driven を扱う。二つの種類の信号をアダプタで共通のイベントへ変換する。発生源、対象、数を渡し、実際の EventTarget で登録済みの処理へ届ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共通のイベント | アダプタで外の鐘・予約の情報を source、board、amount にする | WHATWG DOM CustomEvent と実際の EventTarget |
| イベントの引数 | 元の発生源は detail に、event.target は中継器。加える数1と2を別々に適用 | ブラウザーと Node の標準 API の固定試行 |
| 通知順と最終値 | 赤の鐘と予約の順が変わる。青3、赤1。存在しない対象の信号は変換時に除外 | 固定の二順序を実行 |

予約は実時間を待たず、入力列で順を指定する。ブラウザーのタスク源ごとの順、DOM の伝播、ユーザーが作る自由なイベント処理や framework の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM CustomEvent](https://dom.spec.whatwg.org/#interface-customevent)
- [WHATWG DOM EventTarget](https://dom.spec.whatwg.org/#interface-eventtarget)
