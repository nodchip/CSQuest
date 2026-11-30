# 出典と素材の確認

2026-10-31 時点の確認。利用者向けの表示は [出典と素材](../sources.html)。新しい素材を追加した際は、出典と利用条件を個別に確認する。

| 対象 | 確認した内容と現在の扱い |
|---|---|
| [Computer Science Curricula 2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) | 原典４ページに © 2024 ACM, IEEE, AAAI と記載。カリキュラム指針を教育教材・プログラムの開発に使う許可が記載され、それ以外の利用は個別許諾が必要とされる。教材の参考として利用し、原典をリンクする。PDF自体はリポジトリに含めていない。これは原典全体を一般に再配布できるライセンスの主張ではない。 |
| [Proof Dungeon](https://github.com/kihara-logic/proof-dungeon) | 企画上の参考作品。[公式ライセンス](https://github.com/kihara-logic/proof-dungeon/blob/main/LICENSE) はソフトウェアを MIT、指定された物語・解説等の内容を CC BY-NC-SA 4.0 と区別している。作品を参考として表示する。この記録は他作品の素材を無条件で再利用できるという意味ではない。 |
| [DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt) | © 2014 The DM Sans Project Authors。SIL Open Font License 1.1。現在は Google Fonts から実行時に読み込み、フォントファイルをリポジトリには同梱しない。 |
| [Noto Serif JP](https://github.com/google/fonts/blob/main/ofl/notoserifjp/OFL.txt) | © 2012 Google Inc.。SIL Open Font License 1.1。同じく実行時に読み込み、フォントファイルは同梱しない。 |
| [Iris](https://doi.org/10.24432/C56C76) | R. A. Fisher (1936), Iris [Dataset], UCI Machine Learning Repository。配布元は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) を指定。`data/iris.data` は原データ、`src/iris-samples.js` は Versicolor・Virginica の花弁の長さと幅を 0.1 cm 単位に変換して抽出したもの。`src/iris-setosa.js` は Setosa 50件の花弁の長さと幅を同じ単位で抽出したもの。依頼553の仮変更は実験中のみで原データを書き換えない。原データ SHA-256 は `6f608b71a7317216319b4d27b4d9bc84e6abd734eda7872b71a458569e2656c0`。 |
| [UD English EWT 2.18](https://github.com/UniversalDependencies/UD_English-EWT/blob/r2.18/README.md) | 注釈 © 2013–2021 The Board of Trustees of The Leland Stanford Junior University、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。依頼1151は[公式の公開統計](https://universaldependencies.org/treebanks/en_ewt/)から７見出し語と種類数を選び、学習用に整理した。元の文章は収録しない。原文の権利は複数の出所に属する旨が README に記載されており、注釈と同一の条件だとは主張しない。 |
| ゲーム内のイラスト | CS Quest 向けに画像生成ツールで制作。風景、人物、依頼の結末、地図は `data/art/` の WebP を使用する。生成時の指示や確認記録は同ディレクトリの `*-prompts.md` および対応文書を参照。 |
| その他 | 教材の図の一部は HTML、CSS、インライン SVG で描画する。個別の教材が参照する RFC、仕様、マニュアル等は各対応文書や画面にリンクする。 |

確認範囲は現在のリポジトリのファイル名、HTML/CSS の外部読み込み、上記の原典・ライセンス表示。独立した著作権監査や全文章の類似性調査を完了したことは意味しない。

## ゲーム内画像の配信最適化

公開版 `b533def3` と比較。`data/art/` の画像（共有カードを含み、出典の Markdown を除く）は **944,724,600 バイトから 422,391,697 バイト**になった。約 **55% 削減**。PNG 61枚と既存 WebP 1,494枚を見直し、同じ絵の2組をまとめて、ゲーム内の WebP 1,553枚とした。イラストは元の縦横比を保ち、人物の透明部分も保持した。工房・人物・結末の代表画像を同じ表示寸法で目視確認した。

| 代表画像 | 変更前の寸法・バイト | 変更後の寸法・バイト |
| --- | ---: | ---: |
| 工房の背景 | 1672 × 941、3,673,141 | 1440 × 810、409,788 |
| 灯花の街 | 1672 × 941、3,415,278 | 1440 × 810、371,974 |
| リラ | 1024 × 1536、2,098,140 | 633 × 950、102,904 |
| 最初の依頼の結末 | 1672 × 941、3,394,908 | 1200 × 675、246,500 |
| 工房の指示書の結末 | 1672 × 941、498,152（WebP） | 1200 × 675、247,962 |

タイトルの背景を優先して読み込み、人物や地図のサムネイルには遅延読み込みを指定した。画像の寸法をあらかじめ渡し、画像が表示される前から領域を確保する。

## 共有カードの画像

2026-11-29 に組み込みの画像生成ツールで制作し、共有カードは1200×630のJPEG、ファビコンは64×64のPNGとして出力した。[共有カード](../data/art/csquest-social.jpg)・[ファビコン](../favicon.png)

- 共有カード用の入力

  > Use case: illustration-story. Generate an original Japanese fantasy browser adventure game's social card illustration. A small dark timber workshop with amber windows sits beside a stone path in an enchanted emerald forest at dusk. A tiny luminous gold leaf spirit lights the path and a little adventurer with a satchel approaches from a distance. Beyond the trees to the right, a distant village, waterfall and mountain tower suggest the journey ahead. Sophisticated storybook gouache with hand-painted texture, warm amber against deep evergreen and blue. Wide horizontal 1200×630 composition. Use the center 65% of height for all important subjects so a 1.9-to-1 crop is safe. Include one large, elegant, highly legible ivory title reading exactly “CS QUEST” in the central-left area on naturally darker forest, with ample clearance around the edges. No additional text, borders, logos, UI, or modern objects.

- ファビコン用の入力

  > Use case: logo-brand. Create a simple square raster favicon for the original Japanese fantasy adventure CS QUEST. One luminous amber-gold four-point lantern spark with a tiny soft green leaf inside, centered and boldly silhouetted on a flat very dark evergreen background. Warm storybook palette, extremely recognizable at 16x16 pixels, strong clean graphic shapes, generous padding, no text, no border, no extra symbols, no ornament beyond the central spark.
