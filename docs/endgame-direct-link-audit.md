# 隣の塔へ光で知らせを送る

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200頁、NC-SingleHop の KA Core トピック1・2、学習成果1・3に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 媒体 | 250 mの距離と設置条件、手元の機器の仕様を照合し、銅線・無線・光から光を選ぶ。 |
| 振幅変調 | 振幅の小・大を０・１に対応づけて0110を得る。 |
| 周波数変調 | 同じ長さの時間区間内で、１周期・２周期を０・１に対応づけて0101を得る。 |
| 帯域・記号速度・ビット速度 | 100〜120 kHzは幅20 kHz。毎秒10,000記号で４値を区別できれば、１記号で２ビットを表し20,000 bit/sになる。 |
| タイミング | 一定のレベルが続く NRZ とビットの中央で変化するマンチェスターを比べる。タイミングの手がかりが増える分、短い時間の信号変化が必要になる。 |
| 区切りの変換 | 本文41 7E 7D 42を7E 41 7D 5E 7D 5D 42 7Eにする。本文の両方の特殊値をエスケープする。 |
| 追加量 | この本文では区切りとエスケープ付きが８バイト、１バイトの長さ欄を使う方式が５バイト。 |
| 境界を見失う場合 | 長さ欄の誤りで次の境界を誤認し得る。区切り方式では後に正しい印を見つければ再同期できる場合がある。本文の正しさを確認するには別の検査が要る。 |

媒体の距離と無線の結果は例の入力条件で、機器全般の規格値は扱わない。４値の例では、同じ記号速度と伝送に使える周波数の範囲を仮定する。信号対雑音比、受信誤り率、周波数帯域と記号速度の厳密な関係は未評価。エスケープは RFC 1662 のオクテット単位の考え方を使い、FCSやアドレスなどを省く。長さ方式にも他のヘッダーと検査がない場合を比べる。 [IEEE 802.3](https://standards.ieee.org/ieee/802.3/10422/) · [MIT の変調資料](https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006/1e8d60eb6c0a68cc48e81af039fd4af6_book_6.pdf) · [TI のマンチェスター符号の資料](https://www.ti.com/lit/ds/symlink/cc1021.pdf) · [RFC 1662 §4](https://www.rfc-editor.org/rfc/rfc1662.html#section-4)

学習成果1の自由な説明に代えて、条件に合う媒体を選び、ビットを復号して、帯域と速度を判別する。学習成果3では、別の方式で同じデータを送るときのタイミング、送信量、再同期を比較する。実回線での測定、波形処理の実装、規格どおりのフレームの送受信は未評価。

`tests/new-entrances.test.js` で正誤と保存形式を検査し、既存の変調・エスケープの模型で読み取りとバイト列を照合した。`tests/tower-gate-quest-groups.test.js` で開放を検査した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-direct-link.playwright.js` は検証用の保存データを使い、Edge の幅213・390・1200 pxで誤答、キー操作、選択の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-direct-link.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

A new wide 16:9 ending illustration for Japanese fantasy learning adventure CSQuest. Project-owned reference is only for Alto's dark tousled hair, ochre scarf and blue tunic, and fine anime watercolor textures. In a cozy stone relay equipment room at rainy twilight, Alto and a village apprentice proudly watch pulses of warm light through a thin translucent glass fiber coiled on a dark worktable between two lantern-like wooden signal instruments. A compact bronze aerial with rain beyond it is visible by the open tower window and an old copper wire spool sits unused on a shelf. The scene conveys the two ends of one direct link and relief that the message has arrived. Painterly believable fantasy materials, lantern reflections and cool shadow, distinct intimate composition, no readable words, numbers, labels, charts, UI, brands or watermark.

</details>
