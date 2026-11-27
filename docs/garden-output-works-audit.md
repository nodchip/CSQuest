# 花の絵を窓と紙とフィルムに出す

星読みの庭園の依頼 `garden-output-works` は「花壇の絵を作る」から受けられる。

| CS2023 GIT-Fundamentals（CS Core、印字155頁） | 体験と判定 |
| --- | --- |
| トピック2.a ディスプレイ | 背後の灯と RGB の小窓を操作し、黄色、シアン、灯がない場合の結果を比較する。液晶の光の通り方と RGB 有機 EL の発光を区別する。 |
| トピック2.b プリンター | 白紙と同じ大きさの４点で黒の面積を０・50・100%と変える。１画像画素と物理的な印刷の点も区別する。 |
| トピック2.c アナログフィルム | 白黒の絵を露光して現像し、できたネガから紙に焼き付ける。合計９区画の元の絵・ネガ・正像の明暗を比較する。 |
| トピック2.d.i 解像度 | 900 × 600画素の画像を３・６インチに広げ、300・150 ppi を比較する。600 dpi の装置の点の密度と元画像の画素を区別する。画面の画素数は表示枠の例で扱う。 |
| トピック2.d.ii 縦横比 | 1280 × 960の絵を1920 × 1080の枠に映し、伸長、切取り、余白を比較する。形を保って全体を見せる場合は1440 × 1080となり、片側に240画素の余白ができる。 |

液晶は二値の簡略化した TN 型、印刷は等面積の網点、フィルムは白黒２値の模型。照明・色域・インクや紙・フィルムの化学や階調を実測しない。画面の図には同じ結果が伝わるキャプションと説明が付く。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[EIZO の LCD と OLED](https://www.eizo.com/library/basics/oled/)、[Adobe の印刷解像度](https://helpx.adobe.com/photoshop/desktop/crop-resize-transform/resize-adjust-resolution/printer-resolution.html)、[米国議会図書館のデジタル出力事例](https://www.loc.gov/preservation/resources/rt/guide/guid_c.html)、[W3C の画像の収め方](https://www.w3.org/TR/css-images-3/#the-object-fit)。
- `tests/garden-output-works.test.js` は小窓の色、網点５段階、白黒反転、２サイズの密度、３方式の縦横比、全段階の誤選択を検査した。従来の液晶・網点・フィルムのテストも確認した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。光のない小窓、ネガを正像として使う操作、丸い印の引き伸ばしを差し戻した。図形の縦横比と図の説明、キーボード、フィルムの選択の途中保存、結末絵、達成後の再開を検査した。 `scripts/garden-output-works.playwright.js`
