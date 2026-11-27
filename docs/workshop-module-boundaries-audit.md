# 工房の道具を貸せるようにする

CS2023 の FPL-Abstraction と FPL-Constructs を扱う。本物のモジュールの公開範囲を調べ、データ表現と作業の共通手順を別にし、成功・回復・伝播で片付けを検証する。基本構文は前の依頼と合わせて扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基本構文 | 定数・変数・入れ子宣言・式・命令・代入・選択・二種類の反復・反復子・関数と手続きを前の依頼で操作 | [灯りの手入れをくり返す巻物を組む](workshop-lantern-procedures-audit.md) |
| モジュールとデータ | JavaScriptモジュールの名前空間で実際に公開された名前を調べ、一覧とMapのどちらでも同じ操作結果を検証 | ECMAScript Modules、固定モジュール |
| 制御と例外 | 仕事を渡した場合の成功、取り扱う例外、処理できず呼び出した側へ戻る例外で、台の閉鎖を確認 | ECMAScript Try Statement、固定モジュールの例外とログ |

二つの表現と三つの完了経路に限定してデータ、制御、宣言を評価する。一般の例外安全性の証明、多数の仕事の並行利用、別言語のモジュールの設計や自由なコード記述は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Modules](https://tc39.es/ecma262/#sec-modules)
- [ECMAScript Try Statement](https://tc39.es/ecma262/#sec-try-statement)
