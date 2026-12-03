# 回る灯りが描く軌道を選ぶ

輪の回す向きと速さ、車輪を止める場所、針から灯りを離す量を変え、表と図に光の位置を反映する。

観測所の依頼 `observatory-orbit-lights` は CS2023 の `MSF-Calculus` KA Core トピック 4 と、学習成果 4.a・4.b（印刷ページ 193）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 同じ楕円の進み方を比べる | x = 3 cos t、y = 2 sin t から (x/3)² + (y/2)² = 1 を得る。−t なら向きが逆。2t なら元と同じ方向で一周にかかる時間が半分。 |
| 車輪の縁の跡を求める | 半径１で滑らずに回る車輪のサイクロイドは x = t−sin t、y = 1−cos t。出発点 (0,0)、頂上 (π,2)、一周後 (2π,0) を追い、接地点で速度が０になることを確認する。 |
| 負の半径を使う | (−2,π/2) は (2,3π/2) と同じ (0,−2) を表す。角度に 2π を足す場合や r=0 も比べる。 |
| らせんを描く | r=θ では θ を０から 2π まで増やすと、向きが一周する間に距離も０から 2π になる。直交座標に移して主要な点を読む。 |
| 極座標の輪を変換する | r=2 sin θ と r²=x²+y²、r sin θ=y から x²+(y−1)²=1 を得る。θ が０から π で一周。原点を含む円を描き、形と中心を確認する。 |

角度はいずれもラジアン。図ごとに横と縦の１単位の長さを揃え、曲線と主要点は図の下にも文章で示す。曲線の選択と試行で、向き、位置、表示の変換を確認する。任意の曲線を自由に定義・変換すること、弧長積分や曲率の一般的な導出は評価範囲外。

[計算と進行のテスト](../tests/observatory-orbit-lights.test.js)で楕円の式、車輪の三点、極座標の変換と開放・試行後の進行を確認する。[ブラウザーの検証](../scripts/observatory-orbit-lights.playwright.js)では幅213・390・1200・1280pxで針の向きに応じた図の更新、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の媒介変数表示](https://openstax.org/books/calculus-volume-2/pages/7-1-parametric-equations)
- [OpenStax の極座標](https://openstax.org/books/calculus-volume-2/pages/7-3-polar-coordinates)
