# 観測所の「花弁の測定値から種類を見分ける」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字71〜75頁の AI-ML の分類、前処理、実測データ、評価・調整と、学習成果3・4・9・13に対応する。夢見の観測所の「観測道具と花の記録を調べる」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 入力と出力 | 花弁の長さと幅を入力にする。予測するのはヴァーシカラーかヴァージニカか。正解の種名を渡すのは訓練や採点のとき。 |
| 分割 | 種ごとに30・10・10件を訓練・検証・テストに取り分ける。同じ記録は繰り返し使わない。訓練から変換と境界を作り、検証で方法を決め、最後にテストの成績を測る。 |
| 分類方法 | 測定値の長さの境界、幅の境界、元の尺度の１近傍、標準化した１近傍を同じ20件で比べ、それぞれ18・19・19・20件正解。 |
| 近傍数を調整 | 標準化を固定して、k が1・3・5・59の候補を比較する。検証で20・19・19・18件正解。k=1に固定してからテストを開く。 |
| 成績を数える | 取り置いた20件では正解19・誤り1。陽性としたヴァージニカの適合率は10/11、再現率は10/10。全件を陰性にすると正解率10/20、適合率は値が定義できない。 |
| 漏洩を調べる | テスト１件の測定値を仮に変える。訓練だけで求めた花弁の長さの平均は48.93 mmのまま。テストを混ぜた平均は49.31 mmから49.98 mmへ変わる。 |

測定値は UCI の Iris データから、ヴァーシカラーとヴァージニカ各50件の花弁長・幅をミリメートルで使う。出典とライセンスはプロジェクトの資料一覧に記載した。種ごとの既存の記録順を使って固定分割する。標準化は、訓練の平均との差を訓練の標準偏差で割る。境界は訓練中の近接する値の間などから、訓練の正解が最多の値を取る。複数近傍は二乗距離で並べて多数決する。同距離のときは記録順を用い、比較する k は奇数にした。[UCI Machine Learning Repository の Iris データ](https://archive.ics.uci.edu/dataset/53/iris) [scikit-learn の前処理とデータ漏洩](https://scikit-learn.org/stable/common_pitfalls.html)

| 実際の種類 | ヴァージニカと予測 | ヴァーシカラーと予測 |
| --- | ---: | ---: |
| ヴァージニカ | 10 | 0 |
| ヴァーシカラー | 1 | 9 |

同じ１近傍の実装を訓練用に適用すると60/60になる。訓練の予測では照合先に同じ記録がある。検証に使った20件も、方式や k を選んだ後の最終成績を推定するためには再利用しない。取り置いた成績は、利用した２種とこの測定記録での値とする。独立した将来の標本、他地域や別の種の性能、自由な実装・説明は評価外。公開データは同じ研究の記録で、独立な将来データによる検証が必要な場合は別に測定する。[scikit-learn の混同行列の例](https://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html)

`tests/observatory-iris-fieldwork.test.js` と既存の Iris のテストで、分割と重複の有無、境界と距離、４つの近傍数、指標の分母、テストの入力を変えた場合、全選択と途中保存を検証した。`scripts/observatory-iris-fieldwork.playwright.js` で Edge の213・390・1,200 pxで試行、誤答、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-observatory-iris-fieldwork.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 textured watercolor anime fantasy ending in CSQuest. Use reference only for Sena, brown-haired observatory keeper with glasses and gold-trimmed navy star-patterned sleeves, and the storybook painting style. New composition outdoors at a hillside observatory garden under a rose evening sky. Sena checks two fresh iris specimens with deep violet and lavender petals using a simple precision divider. A young adventurer in a weathered feathered hat closes a small tray with reserved specimens and opens a separate leaf-bound record beside two neatly arranged baskets of irises. View across a stone bench at eye level, large true iris flowers and natural stems, astronomical dome softly in background, blue and lavender palette with warm light. No legible writing, numerals, logos, diagrams or interface.

</details>
