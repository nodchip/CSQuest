# 灯りの手入れをくり返す巻物を組む

CS2023 の FPL-Abstraction を扱う。入れ子の宣言から定数と変数を区別し、値を得る式と帳面に書く命令、回数と条件の反復、反復子を操作する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 定数と変数 | 内側のtotalを代入したあとで外側を読み、外側の新たな代入を見る | ゲームで実行するブロックの固定例 |
| 式と命令 | 真偽で数を選ぶ式、数を返す関数と、呼ぶと帳面に記録を足す手続き | 選択式の評価と記録を更新する固定手続き |
| 繰り返し | 回数が決まるfor、準備の条件を繰り返すwhile、0を含む反復子の4回のnext | Javascriptの反復子と3つの終了例 |

FPL-Abstraction トピック5の基本構文部分を扱う。モジュールと例外は後続の依頼で検証する。提示された部品を選び、名前と状態を追う。新しい手続きを自由に設計することや、任意のループの停止の証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Iteration](https://tc39.es/ecma262/#sec-iteration)
- [ECMAScript Iteration Statements](https://tc39.es/ecma262/#sec-iteration-statements)
