# 在庫の表示が変わった行を突き止めて直す

CS2023 の SF-Overview を扱う。JSONの解析結果と既存の層間エラーモデルを使う。ローカルのNode Inspectorで、予備値を選ぶ一行の前後で値を調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 層間の検出と通知 | 代替 | OS・ライブラリ・アプリのどこで気づき、何を次に知らせるかを事例で選ぶ。 |
| ステップ実行と回帰 | 代替 | ゲーム内の値を行ごとに追う。Node Inspectorで2、3、4、5行目に実際に停止し、4、5行目のsuppliedは0、表示値は修正前9、修正後0と照合した。 |

固定のステップ記録から不具合を特定する代替評価で、プレイヤーが任意のデバッグツールを操作する評価ではない。破損やファイルがない場合に起こる異常の一部を扱う。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Inspector API](https://nodejs.org/api/inspector.html)
- [ECMAScript の Nullish Coalescing](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html#sec-binary-logical-operators)
