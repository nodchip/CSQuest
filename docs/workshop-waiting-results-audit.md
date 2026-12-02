# 倉庫の返事を待つ間に荷札を揃えよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

待っている間の独立作業、返事を確定したあとに現在の仕事を終えてから再開する順番、成功と失敗を、操作履歴から再生する。Python Future の結果取得前後も別々に試す。既存の JavaScript と Python の確認例に対応する固定モデルで、実際のスケジューリング、任意のコードの実装、並行性の一般的な保証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise-objects)
- [Python concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html)
