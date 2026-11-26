# 港の「荷札と巡回の記録を組み立てる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Data-Structures 学習成果1（印字232頁）、AL-Foundational トピック3・5（印字88頁）に対応する。[ECMAScript の配列](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array-objects) に基づき、位置を使う配列と、その上に作れる順序つきの抽象データ型を扱う。

| 対象 | 対応する操作 |
| --- | --- |
| SDF-Data-Structures 学習成果1 | 港の「荷札と巡回の記録を組み立てる」で、固定順の組を名前付きのレコードにし、空き位置のある配列を位置で読む。次の要素を付け替えて連結リストに挿入・削除し、スタックで記録の追加・参照・取り出しを選ぶ。港の「港の受付に合う札入れを選ぶ」では、待ち行列・辞書・集合を割り当てて同じ番号の荷物を重複処理しない手順を試す。[受付の検証](harbor-structure-choice-audit.md) |
| AL-Foundational トピック3 | 港で、組の位置とレコードの項目名の違いを適用する。工房の「二つの給油器を同じ設計で作る」では、オブジェクトが個別の状態を持ち、公開操作で変更する。[給油器の検証](workshop-two-dispensers-audit.md) |
| AL-Foundational トピック5 | 変更前の記録を積み、一番上の記録を見る操作と入れ物から取り出す操作を使い分ける。後に積んだ状態を先に取り出して直前の変更を戻し、取り出す向きが逆の場合や記録が空の場合を比較する。 |

港の組とレコードは、JavaScript の配列と名前付きプロパティで表す。言語によって型や各データ構造の実装は異なる。自由なコード記述、別の言語での型の宣言、一般のデータ構造やメモリ上の配置の実装は直接評価しない。

`tests/harbor-manifest-trial.test.js` は3試行で可能な選択を正答判定と照合し、空き位置、リンクの切断と循環、取り消しの方向、途中保存を検証する。待ち行列・辞書・集合の組は `tests/harbor-structure-trial.test.js`、給油器の操作は `tests/workshop-dispenser-trial.test.js` が検証する。

`scripts/harbor-manifest-tools.playwright.js` は港の依頼一覧から到達し、誤った棚位置、巡回順、最古の変更を戻す結果、保存・再開、キーボード、フォーカス、結末絵、達成を確認する。関連操作は `scripts/harbor-structure-choice.playwright.js` と `scripts/workshop-two-dispensers.playwright.js`、新規開始からの通し確認は `scripts/story-climax-journey.playwright.js` を使う。
