# 観測所の「欠けた観測記録を整えて比べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字71・73・75頁の AI-ML トピック5b.i・5c・5d・20a、学習成果10に対応する。夢見の観測所の「予測の方法を試す」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 数値を変換する | 訓練の高さ160〜180を０〜１に変換する。高さ190に同じ変換を適用すると1.5になる。標準化では平均との差を標準偏差で割る。別の例で尺度をそろえると、光と高さのどちらが近さに影響するかが変わる。 |
| 欠損を補う | 観測済みの光の平均0.5で空欄を埋め、空欄だった位置を別の列で示す。北の例では補完のみ３件、印を使う規則４件正解。南で同じ規則を使うと４件対３件になる。 |
| 色を符号化する | 色の大小を決めず、赤・青・緑を別の列とする。未登録の紫と空欄を３列で表すと同じ０の並びになり、予約した列があれば区別できる。 |
| 手順を組む | 先に訓練とテストに分ける。訓練から光の補完値と高さの変換基準を出し、両方に同じ基準を適用する。先にテストを混ぜると高さの最大値が180から181になる。 |
| 二方式を比較する | ６件を予測した後で正解を開く。１近傍は４件、各種類の中心を使う方式は５件正解。札 J は両者の予測が割れ、札 I は両者とも外れる。 |

高さの最小最大変換は、訓練の最小値との差を訓練の範囲の幅で割る。標準化の分母は訓練の標準偏差。定数列では分母に１を使い、訓練の値を０に移す。この演習の欠損補完では観測された光の値が少なくとも一つ必要。欠損した場所の別列は元の値を復元する情報を持たず、欠損と正解の関係が変わると性能にも影響する。色を登録する列は、学習前に赤・青・緑と、未登録・欠損に分けて固定する。[scikit-learn の数値とカテゴリの前処理](https://scikit-learn.org/stable/modules/preprocessing.html)

分類には、高さの最小最大変換、０〜１の光と欠損の印、色の５列を使う。最近傍は訓練中で二乗距離が最も小さい行を使う。中心方式では、種類ごとに変換後の特徴を平均し、距離の近い中心を使う。同じ入力と正解で比較し、結果を見てから二方式の設定を変えない。

固定の架空データと、変換・評価の手順を順に選ぶ操作を代替評価とした。学習成果10が求める前処理と評価の実装は、札を組み、設定に応じて計算される特徴・予測・正解数を確認する。自由なコード、任意のデータの準備、欠測原因の推定、別の観測集団での性能は評価外とした。

`tests/observatory-prepare-records.test.js` と既存の前処理テストで、欠損、色、尺度、二方式の予測、誤った手順、全選択、途中保存を検証した。`scripts/observatory-prepare-records.playwright.js` で Edge の213・390・1,200 pxで試行、誤答、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-observatory-prepare-records.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 richly textured watercolor anime fantasy quest ending for CSQuest. Use supplied painting as reference only for Sena with glasses, brown hair and navy clothing embroidered with stars, the small feather-hatted traveler, and illustration craft. Completely new composition on the observatory's sunlit outdoor terrace. Rows of small crystalline stones sit on trays with colored glass and wooden tokens. Sena and the traveler place a neutral cream token deliberately into an empty measurement slot while a separate blue cloth marks a tray of untouched records. The slate tablet has no writing, just colored round stones organized in rows. A copper dome and airy clouds behind, pastel lavender, blue morning light, eye-level view from the side. No letters, numerals, icons, branding, diagrams or interface.

</details>
