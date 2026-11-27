# 灯りの点検結果を通行の規則へ渡す

CS2023 の FPL-Logic を扱う。オブジェクトが公開する状態を論理の事実へ写し、点灯・許可・閉鎖から答えを導く。消灯してからの古い事実と更新後の正しい答えを比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| オブジェクトと推論を接続 | 非公開の状態を持つ三つの道具を操作し、公開した点灯から事実を作る | JavaScript のクラス、SWI-Prolog の事実を組み合わせて実行 |
| 複数条件 | 初めは橋だけ。森は許可証なし、門は閉鎖 | Prolog の固定規則を実行 |
| 更新の時点 | 橋を消して実際は森だけ点灯。古い事実ではまだ橋。更新後はどこも通れない | SWI-Prolog に事実の写しを再登録して比較 |

既知の三つの道と点灯の事実を受け渡す固定例。任意のクラスや規則、ログトーク等の言語機能、並行処理中の同期や整合性は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Class Definitions](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)
- [SWI-Prolog Dynamic predicates](https://www.swi-prolog.org/pldoc/man?section=dynpreds)
