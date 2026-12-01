# 灯りの手入れをくり返す巻物を組む

CS2023 の FPL-Abstraction を扱う。入れ子の宣言から定数と変数を区別し、値を得る式と帳面に書く命令、回数と条件の反復、反復子を操作する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 定数と変数 | 工房の壁、奥の作業室、封印つきの札への書き込みを試す | JavaScript のブロックスコープと読み取り専用の札のモデル |
| 式と命令 | 東西の灯りの状態から必要な油を計算する操作と、帳面へ場所を書く操作を試す | 条件式の評価と記録の更新 |
| 繰り返し | 二回で終える場合と、手入れ済みの灯りを見つけて終える場合を比べる。「0」の札を引いたときと札が尽きたときを確認する | 条件に応じたループの打ち切りと JavaScript の反復子 |

FPL-Abstraction トピック5の基本構文部分を扱う。モジュールと例外は後続の依頼で検証する。提示された部品を選び、名前と状態を追う。新しい手続きを自由に設計することや、任意のループの停止の証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Iteration](https://tc39.es/ecma262/#sec-iteration)
- [ECMAScript Iteration Statements](https://tc39.es/ecma262/#sec-iteration-statements)
