# 届いた知らせを帳面にそろえる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=199) 印字199頁、NC-Reliability の KA Core トピック1と学習成果4に対応する。学習成果4は選択式の代替評価。物語の結末後、空の中継塔の「塔の記録を受け取る」から依頼を開く。

| 場面 | 選択で確かめること |
| --- | --- |
| UDP の記録を読む | 7・8・9を各１回送信、9・7・7を受信。この期間中に８番が欠け、９番と７番は順序が逆転し、７番が重複している。観測期間後に８番が届く余地は残る。 |
| 送り手の規則を組む | 番号と本文を保持し、同じ番号の確認で進み、時間切れなら同じ番号と本文を再送する。 |
| 受け手の規則を並べる | 番号を照合し、待っていた知らせを帳面に写してから、受信済みであることを返す。 |
| 確認の欠落を試す | 受信済みの７番を再び受け取ったら、帳面には追記せず７番の確認を返す。 |
| データの欠落を試す | ８番を送った後に、以前の７番の確認が来ても進まない。時間切れ時は８番を再送する。 |
| 遅れて届いた重複を試す | ８・８・９・８が届く場合、帳面に追加するのは８・９の順に１回ずつ。 |
| 再送期限を判断する | 期限までに９番の確認が届かなければ結果は未確認。送り手からは、データが消えた場合と確認だけが消えた場合を区別できない。 |

１組の送り手と受け手、番号を再利用しない１回のセッション、初期番号の一致、途中で状態を失わない受け手を前提とする。確認を受ける前に次を送らない。実際の UDP で再送をするには再送による輻輳への対処も求められる。この教材の規則では輻輳制御、タイマー値の設計、番号の周回、再起動後の番号の照合、実通信での観測を評価しない。 [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html) · [RFC 8085 §3.3](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.3)

学習成果4の代替として、送信側の条件と受信側の処理順を組み立て、組み合わせた規則をゲーム内の配送試験で実行する。障害なし、データの欠落、確認の欠落、データの欠落直後に届く古い確認を試す。障害は１回だけ発生し、通信は１通につき最初の送信と１回の再送まで。成功条件は７番と８番を順に１回ずつ記帳し、記帳より前に確認を返さず、送り手が２通の確認を終えること。確認の番号を問わずに採用すると古い確認の試験で８番が抜け、受信の確認を記帳より先に置くと、順序の違反を指摘する。失敗した試験の記録を見て規則を変え、４件とも成功すると次に進める。自由な規則の記述、タイマー値の選定、連続損失への対処、実環境での動作とデバッグは未評価。

`tests/stop-wait-trial.test.js` で各試験と規則違いによる結果を検査した。既存の `tests/new-entrances.test.js` と `tests/tower-gate-quest-groups.test.js` で正誤、選択順の保存、開放を検査した。`scripts/endgame-datagram-rules.playwright.js` では物語の結末を迎えた検証用の保存データから Edge の幅213・390・1200 px で、誤った規則による失敗、規則を修正した後の成功、焦点保持、選択順の保存・再開、達成ダイアログと結末絵を確認した。試験結果は選択を変えると消え、保存した選択を再開すると同じ試験を再実行できる。`scripts/story-climax-journey.playwright.js` では新規開始から物語の結末を経てこの依頼を達成した。

結末絵は既存のアルトの絵を参照して生成し、`data/art/result-tower-datagram-rules.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 ending artwork for Japanese fantasy educational adventure CSQuest. The project-owned reference is only for Alto's character appearance (dark tousled hair, blue tunic and ochre scarf) and the textured painted storybook style. A fresh scene viewed from inside a stone relay tower mailroom at dawn. Alto leans on a large wooden sorting table, calmly handing a single folded parchment with blue ribbon to an elderly alpine courier, while two delivery acknowledgments with matching small wooden pegs are neatly paired beside a brass hourglass. Another folded duplicate remains in a side tray. Through the open round window the mist clears over distant relay towers. Friendly relief and an everyday working room, warm morning sunlight and blue shadows, detailed watercolor anime fantasy, warm artisanal paper texture. Horizontal composition, clear foreground action, no typography, no lettering, no numerals, no interface, no logos or watermark.

</details>
