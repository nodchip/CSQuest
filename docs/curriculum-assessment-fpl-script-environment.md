# FPL-Scripting：環境変数の教材評価

評価日：2026-11-05。[CS2023 印字 p.134](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の CS Core トピック４と、[Bash の環境](https://www.gnu.org/software/bash/manual/html_node/Environment.html)を参照し、依頼153を確認した。判定は「部分」。

依頼は新しく設定した親の値を子に渡すか、起動後の親子それぞれの変更、一度だけ別の値を渡す場合、親が受け継いだ値の除去を５つの固定条件で扱う。子の値は起動時の写しで、後の変更はもう一方を変えない。実際のシェル構文、全環境変数、起動済みプロセス間の他の通信は扱わない。

`tests/environment.test.js` の４テストは５条件の値、起動前後の変更、一時的な値、除去、旧記録と不正な操作の復元を検査する。ローカル版の390・1280px幅で５条件、途中復元とキーボード操作を確認した。この模型の達成は実シェルで環境変数を設定・使用できる能力の証明ではない。

## 2026-11-28 の再評価

工房の依頼で該当する台帳行を再評価した。操作、判定、評価の範囲は[今回の検証記録](workshop-courier-environment-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

## 2026-12-03 の再評価

色の札と工房の覚え書きを渡すか選び、配達便ごとに設定を変える操作を追加した。未設定と空の差を、予備の色を選ぶ決まりで比較する。任意のシェル操作は直接評価しない。 [操作と検証の記録](workshop-courier-environment-audit.md)
