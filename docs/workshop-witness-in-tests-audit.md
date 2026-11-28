# 見つけた失敗を、次の変更でも調べられるようにする

CS2023 の FPL-Methodologies を扱う。境目の誤りを制約検査と入力生成の両方で見つけ、同じ入力と生成の記録から回帰試験に組み込む手順を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 記号テスト | 0〜8の範囲、引く条件、負という違反。前は入力2、後は不成立 | Microsoft Z3で二つの版を実行 |
| 入力生成 | 同じ性質が前の版で失敗。入力2を記録し、種と経路で再現 | fast-checkの試験を生成。種439、経路1で再現し、修正後に同じ試験を実行 |
| 回帰と工程 | 入力2の期待値4を残し、変更時に検査を繰り返す | ゲーム内の固定チェックと、ローカルで実行した正例・反例 |

固定の関数と0〜8の入力を独立に確認する。任意のプログラムのファジング、探索が試していない入力、道具を実際のCIへ導入する作業や自由な実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
- [fast-check reproducing failures](https://fast-check.dev/docs/tutorials/quick-start/our-first-property-based-test/)
