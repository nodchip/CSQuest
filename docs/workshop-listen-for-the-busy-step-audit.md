# 二つの道具で、工房の装置が時間を使う場所を調べる

CS2023 の SF-Evaluation を扱う。画面ではperformance.nowとUser Timingを使う。Node.jsの観測では加工480,000,000回、集計16,000,000回。加工の計算値995962887、集計95999985。ブラウザー上で区間を体験する版は回数を減らしている。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ブラウザーの計測 | 直接 | performance.measureで二つの区間の実時間と計算結果を表示する。 |
| CPUプロファイラー | 代替 | Node.js v26.13.1を--cpu-profと標本間隔250で動かした。インライン化とMaglevを切って名前を追い、616標本のうち加工578、集計21、他17と照合した。 |

CPU標本の記録は一例で採取タイミングと最適化設定に依存する。ブラウザー用の教材が任意の端末で実測する値は変わる。任意のプロファイラーの操作や、網羅的な性能原因の独立調査を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js CLI CPU profiler](https://nodejs.org/api/cli.html#--cpu-prof)
- [W3C User Timing](https://www.w3.org/TR/user-timing/)
