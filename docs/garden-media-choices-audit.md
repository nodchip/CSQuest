# 祭りの絵と音に合う形式を選ぶ

星読みの庭園の依頼 `garden-media-choices` は「花壇の絵をつくる」「花の絵を窓と紙とフィルムに出す」の達成後に受けられる。

| CS2023 GIT-Fundamentals（CS Core、印字155〜156頁） | 体験と判定 |
| --- | --- |
| トピック4.a.i 可逆形式 | 元の画素と半透明を保つ PNG を選ぶ。ブラウザーで小さな画像を復号し、元の画素との差を数える。TIFF では可逆の方式を選べることも確認する。 |
| トピック4.a.ii 非可逆形式 | 容量の条件に収まる一般的な非可逆 JPG の見本を選ぶ。GIF では表に合わせて減色する段階と、色の番号を可逆に圧縮する段階を区別する。 |
| トピック4.b ベクタ形式 | ４ × ４の画素を拡大する方法と、図形の位置を使い16 × 16で描く方法を比較する。SVG で図形と画像を一緒に使えることも示す。 |
| トピック7 保存と再計算 | 無圧縮で12枚を保存する589,824バイト・１枚２msと、形・位置から描き直す20バイト・１枚８msを、容量の厳しい場所と表示時間の厳しい場所で比べる。 |
| 学習成果5（代替評価） | 写真、半透明の印、透ける動く旗、歌、音声付きの動画について、JPG・PNG・GIF・MP3・MP4 を受取側の条件に合わせて選ぶ。内容や圧縮方式の違いを選択後に確かめる。 |

配る見本の KB と表示時間はゲーム用の条件。実際に符号化する比較は24 × 24の PNG と JPEG に限る。例の容量による順位は全画像に適用できない。実器材での再生互換性、任意の媒体の形式選びと自由な説明は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[W3C の PNG 仕様](https://www.w3.org/TR/png/)、[JPEG 1](https://jpeg.org/jpeg/)、[米国議会図書館の GIF](https://www.loc.gov/preservation/digital/formats/fdd/fdd000133.shtml) と[MP4](https://www.loc.gov/preservation/digital/formats/fdd/fdd000155.shtml)、[W3C の SVG 仕様](https://www.w3.org/TR/SVG2/)。
- `tests/garden-media-choices.test.js` は５種類の制約、色の表、拡大結果、２方式の容量と時間、８段階の正誤を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。PNG の576画素と半透明を復元し、JPG の復号では変わる画素と不透明な領域を確認した。大きすぎる写真と画素拡大を差し戻した。キーボード、描き直しの選択の途中保存、達成ダイアログ、結末絵、再開も検査した。 `scripts/garden-media-choices.playwright.js`
