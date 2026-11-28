# 設計の点検、実際の試験、状態の検査を一緒に使おう

CS2023 の SE-Reliability を扱う。工房は故障のときに守ることと、結果の確かめ方を決めました。

## 検証の根拠

- レビュー／何を守るかと、取り消しの扱いが仕様にあるか、実際の試験／空き、満員、取り消しや保存の結果、モデル検査／二席の場合に到達する３状態を調べ、合計と範囲を確認。
- 容量2、状態は残りと予約数／(2,0)、(1,1)、(0,2)が到達可能、動作／予約と取消。容量の合計を変えない、検査／３つの異なる状態で不変条件。実際の作業場は別に検査。
- TLC2 Version 2026.11.28.004411 (rev: 40a7882)。5 states generated, 3 distinct states found, 0 states left on queue.。容量２の予約・取消で、残り＋予約＝容量と両値の範囲を探索した。

固定した二席のモデルです。モデルの実装との同等性、実システムの故障や全面的な信頼性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
