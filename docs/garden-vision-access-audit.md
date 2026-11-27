# 見え方に合わせて庭を案内する

星読みの庭園の依頼 `garden-vision-access` は「花の形と灯りを記録する」「光とインクで花の色を作る」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| GIT-Fundamentals CS Core トピック3.c（印字155頁） | 動く光を４時点で平均すると４か所に25%ずつ残り、両端２時点だけなら端に50%ずつ残る。架空の観察記録で、観察者と光の広がりによりちらつきが見えなくなる周波数が異なることを確認する。 |
| GIT-Fundamentals CS Core トピック3.d（印字155頁） | 同じ灰色を暗い背景と明るい背景に置き、RGB 値と周囲とのコントラストを比べる。直線的な輝度の斜面と、境界に帯が見えることがあるマッハバンドを区別する。２値の点で中間の明るさを表すディザと、標本化のために模様の見え方が変わるエイリアシングを比較する。 |
| GIT-Fundamentals CS Core トピック3.g（印字155頁） | 色を消した見本で形と文字の案内を確かめる。点滅に依存しない警告と、片眼でも確認できる地図と経路案内を選ぶ。 |
| GIT-Fundamentals CS Core 学習成果4（印字156頁） | 代替評価。見かけの帯を書き足す案を退け、明るさの図に数値と見え方の補足を組み合わせる。 |
| GIT-Fundamentals KA Core 学習成果13（印字156頁） | 代替評価。二つの門に異なる形と状態の文字を付け、同じ灰色にしても通行の可否を見分けられることを確かめる。 |

時間平均とちらつきの値は教材用の模型・観察記録で、画面に点滅を発生させない。輝度の斜面は線形輝度を sRGB に変換して描き、マッハバンドの見え方は観察者や画面条件で異なる。自由な作図や設計、実利用者の観察結果、点滅の規格適合や利用者全体のアクセシビリティは評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Ratliff らのマッハバンドの実験](https://pmc.ncbi.nlm.nih.gov/articles/PMC384078/)、[Physically Based Rendering の画像再構築](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Image_Reconstruction)、[WCAG 2.2 の色の使用](https://www.w3.org/TR/WCAG22/#use-of-color)、[WCAG 2.2 の閃光の閾値](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold)、[一眼で使える奥行きの手がかり](https://www.ncbi.nlm.nih.gov/books/NBK11512/)。
- `tests/garden-vision-access.test.js` は時間標本の平均、架空の観察条件、相対輝度とコントラスト、輝度の斜面、ディザの点の割合、案内の誤選択を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。全９段階の結果、誤答の差し戻し、キーボードによる色の切り替え、色を強制する設定と動きを減らす設定、途中保存、達成ダイアログ、結末絵、再開を検査した。 `scripts/garden-vision-access.playwright.js`
