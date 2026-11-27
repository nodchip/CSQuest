# 欠けた指示から読める文を救う

CS2023 の FPL-Syntax を扱う。欠ける札が数か区切りかによって回復結果が変わることを、停止・同期・局所挿入の実行と診断で確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 誤りの同期 | 数の欠落と区切りの欠落で、次の ; まで捨てた際に残る文を比較 | Bison Error Recovery、既存依頼792の状態遷移 |
| 局所的な挿入 | 有効な代入のあと直ちに名前と等号が出た場合だけ ; を仮追加し、二つの文を保持 | 有限の文法に限った修復の固定実装 |
| 失った値と診断 | 欠けた数を推測せず、期待した札・位置・仮追加の印を列に出す | Bison Error Recovery、三方式の比較の確認 |

教材の一段の代入文と三つの固定入力で解析の回復を比較する。汎用の挿入・削除探索、ネストした文、エラー後の意味の安全性の証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bison Error Recovery](https://www.gnu.org/software/bison/manual/html_node/Error-Recovery.html)
