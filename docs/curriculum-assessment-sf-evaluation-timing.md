# SF-Evaluation：時計を使う性能測定の評価

評価日：2026-11-05。[CS2023 印字 pp.295–296](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の KA Core トピック７と CS Core 学習成果６を依頼1097と照合した。時計の意味と分解能は [MDN の performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) を参照。

両項目の判定は「部分」。ブラウザーで固定された線形探索と二分探索を同じ入力で実測し、練習運転、測定順の交代、各回と単純平均・最小値・最大値の表示を体験する。探索条件や実行環境、時計の分解能によって結果が変わることを振り返る。これは固定実装の経過時間であり、汎用プロファイラーの操作、実サービスの分析、一般の実験設計や測定結果の普遍性を証明しない。

`tests/actual-benchmark.test.js` の５テストは検索結果、注入された時計、測定順、記録復元、表示尺度と測定範囲を検査する。公開版 `1b23b4b7` の390px幅で練習前の拒否、３回の対測定、振り返り、達成後の再読み込みを確認した。最小・最大の表示と再開はローカル版で確認した。測定結果の大小を端末間で一般化していない。

工房の依頼で再評価した。操作と評価の範囲は[検証記録](workshop-listen-for-the-busy-step-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。
