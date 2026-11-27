# 春の庭の展示を開く

星読みの庭園の依頼 `garden-exhibit-sources` は「庭をいろいろな場所から写す」「見え方に合わせて庭を案内する」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| GIT-Fundamentals CS Core トピック1.a（印字155頁） | 芝居を編集して視覚効果を重ねる、創作を表示した生成画像を飾る、客の操作で変わる遊びを用意する、という三つの仕事を区別する。注文の画面、設計（CAD）、加工の手順（CAM）をつなぐ。観測した気温を共通の目盛りで描き、創作と区別する。カメラ画像から位置を拾う処理と、標本から分類の規則を学ぶ処理を例示する。仮想の庭、実景への案内の重ね表示、実物と位置を合わせて操作する仮想模型を比較する。 |
| GIT-Fundamentals CS Core トピック1.b（印字155頁） | 展示の許可と出典を調べ、顔や声が似ている未確認の映像は、普段の連絡先への照会で内容を確かめる。署名で確認できる来歴と発言の正しさを区別する。架空の顔照合試験で、別人の誤合致率 1%・4% と、同じ人の不合致率 2%・12% を比較し、予約札と有人の案内で代替する。 |
| GIT-Fundamentals CS Core 学習成果1（印字156頁） | 展示の位置を絵や地図で見せ、開始時刻を短い音で知らせる用途を選ぶ。合図が聞こえない、周りの音に紛れる場合は、同じ内容の文字で知らせる。手が離せない場合は読み上げた道順も使えることを確認する。 |

観測値と照合試験の件数は架空。観測の図は実際に３個の値から描画し、色の区別がなくても時刻と値を読める。評価は与えられた条件で適した使い方を選ぶ操作に限る。実際の音や没入機器、カメラ、顔写真、署名の検証を使う操作は範囲外。法律上の利用可否や、実在する集団・機器の誤り率は評価しない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Creative Commons の帰属表示の資料](https://creativecommons.org/course/cc-cert-edu/unit-4-using-cc-licenses-and-cc-licensed-works/4-1-choosing-and-applying-a-cc-license/)、[C2PA の来歴仕様の解説](https://spec.c2pa.org/specifications/specifications/2.3/explainer/Explainer.html)、[NIST の顔照合評価](https://pages.nist.gov/frvt/html/frvt_demographics.html)。
- `tests/garden-exhibit-sources.test.js` は観測と生成画像の区別、同じ単位の３測定値、誤判定率の分母、許可と署名の判断、選択肢と進行判定の一致、開放条件を検査する。
- `scripts/garden-exhibit-sources.playwright.js` は、図の高さと表示値、誤答の差し戻し、キーボード操作、途中保存、結末絵、達成の保存をローカルの Edge で検査する。
