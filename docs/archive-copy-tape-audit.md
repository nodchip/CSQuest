# 文庫の「帯の右側に印を写す」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93頁の AL-Models 1d に対応する。KA Core 11の遷移数による時間の測り方も一部扱う。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 印を探す | 処理済みの X と Y を越え、a なら X、b なら Y を書いて右へ進む。運ぶ印が異なるので、次の状態も分ける。元の印を変えない規則では、左に戻るたびに同じ a を写す。 |
| 印を運ぶ | 区切り # を越えて右の空きに着くと、覚えた印を書いて左へ戻る。左の空きから一つ右に進み、次の印を探す。次を探す状態で # を読んだときは、左側の復元に移る。 |
| 元の印を残す | X は a、Y は b に戻して、複写した内容を変えずに停止する。二つとも a に戻すと、ab#ab を得たい場面で aa#ab になる。 |
| 帯の広さと手数 | # だけなら複写する印はない。2文字を複写するには最初の3マスより右にも書く。印が増えると、同じ機械でも遷移数が増える。 |

機械は現在の状態とヘッドの下の記号から、書く記号、移動方向、次の状態を決める。k 個の印を写し終えた時点では、区切りの左で先頭 k 個が X または Y になり、区切りの右に同じ順で k 個が並ぶ。次の往復で k が一つ増え、すべて写すと復元に進む。ここで使う設定では、入力の印の数を n とすると各往復は 2n + 2k + 4 遷移（k はすでに写した個数）。最後の探索と復元に 2n + 2 遷移を使い、合計は 3n² + 5n + 2。画面では実行した遷移を数え、自由な漸近解析は評価しない。[Virginia Tech のチューリング機械と複写の教材](https://opendsa.cs.vt.edu/ODSA/StandaloneModules/20231208145920/html/Turing.html)

固定の規則札を操作して判定する。任意の機械の自由な設計、停止性の自由な証明、時間階層や万能機械は評価外とした。24手での打ち切りは画面の試行上の上限であり、誤った規則が同じ a を何度も写す理由は、a が未処理のまま残ることにある。

`tests/archive-copy-tape.test.js` で a・b の長さ７以下の全入力について、結果、停止位置、遷移数を確認した。誤った規則、書ける位置の制限、全選択、保存中の選択も検査した。`scripts/archive-copy-tape.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-copy-tape.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 richly textured watercolor anime fantasy illustration for CSQuest. Supplied image is for the blonde child in a feathered hat and Aoi in an ochre cloak, and for style only. New composition from a low angle looking down a long forest archive workbench. The child raises a jade lever on a small brass clockwork copying press, and Aoi holds the far end of a newly extended cloth ribbon. The ribbon runs through the press and past where its initial length ended, showing a matching group of red and cobalt flower seals on each side of a single gold divider motif. Sunlit ribbon spilling and curling off the edge near camera, ancient books and dust motes behind. Storybook fantasy craftsmanship. No writing, numerals, diagrams, interface, logos or watermark.

</details>
