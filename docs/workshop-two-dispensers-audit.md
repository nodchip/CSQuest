# 工房の「二つの給油器を同じ設計で作る」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Fundamentals 学習成果7（印字231頁）、FPL-OOP トピック2a・3・7a・7b と学習成果2・9（印字130〜131頁）に対応する。クラス、コンストラクタ、メソッド、非公開フィールドは [ECMAScript のクラス定義](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions) を参照した。

| 対象 | 対応する操作 |
| --- | --- |
| SDF-Fundamentals 学習成果7・FPL-OOP 学習成果2 | 在庫の分け方・公開範囲・初期値・取り出し条件からクラスを組む。同じクラスでＡとＢを作り、初期値と操作の結果から設計を修正する。 |
| FPL-OOP トピック2a・3 | 棚別に状態と振る舞いをまとめ、異なる引数でコンストラクタを呼び、フィールドの値が個体ごとに決まるのを試す。別名で同じ個体を参照する場合と、別の個体の場合も区別する。 |
| FPL-OOP トピック7a・7b・学習成果9 | 在庫の記録を隠して残数と取り出しを公開する。利用者に示す操作名・引数・戻り値を選び、内部の記録方法を変えても用意すべき動作を判断する。非公開にした設計と公開した設計で、外部からの変更が在庫に及ぼす影響を比較する。 |

定義の札を選んで実際の JavaScript クラスを試す体験を、設計、実装、試験の代替評価とする。クラスの自由記述、型付き言語でインターフェースを宣言してコンパイラに検査させる操作、任意の設計や継承は直接評価しない。

`tests/workshop-dispenser-trial.test.js` は全256通りの設計、在庫を保つための入力検査、別の初期値で作る２台、在庫の直接変更と保存記録の妥当性を検証する。`scripts/workshop-two-dispensers.playwright.js` は工房の依頼一覧から到達し、共有してしまう設計、キーボード操作、フォーカス、試行の必須判定、途中保存と再開、結末と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
