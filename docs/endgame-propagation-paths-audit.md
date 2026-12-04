# 板や山をよけて合図が届く道を探す

空の塔との往復を計算し、山の見通しを替える。見えない合図と灯りの合図で、遮る板と反射の影響を試す。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=201) 印字201頁、NC-Emerging の KA Core トピック4に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 静止衛星 | 上り・下りのある１機中継が往復する場合、伝搬距離は高度の４倍以上。高度35,786 kmの例で下限は約477 ms。 |
| 低軌道と応答時間 | 高度600 kmの例では約８ msが下限。100 msを超えないかは、経路と処理などを含めて確かめる。 |
| 低軌道での切り替え | 見える衛星が変わるため、次の経路と地上の遮蔽物を確認する。 |
| ミリ波と遮蔽 | 受信しきい値 −90 dBmに対し、直達 −80 dBm・反射 −85 dBmは使えるが、遮蔽のみの −102 dBmは使えない。 |
| 可視光と反射 | 直達光が遮られても、例の壁からの反射光0.02は仮定した受信しきい値0.01を超える。 |
| 設置前の試験 | 遮蔽物や受信器の位置を変え、使える経路と、応答時間や途切れ方を比較する。 |

衛星の値は伝搬時間の幾何学的な下限で、斜めの経路、地上区間や処理、往路と復路で使う衛星の違いは数えない。直達・遮蔽・反射の測定値はいずれも架空の例。可視光の値は正規化した強度で、ミリ波の値とは直接比較しない。実機を用いた測定、無線の周波数設計、配置から受信電力を推定する作業は未評価。 [NASA の軌道資料](https://science.nasa.gov/earth/earth-observatory/catalog-of-earth-satellite-orbits/) · [NIST のミリ波伝搬測定](https://www.nist.gov/ctl/wireless-networks-division/millimeter-wave-channel-sounding-and-modeling) · [IEEE 802.11 の光通信資料](https://mentor.ieee.org/802.11/dcn/17/11-17-1048-02-00lc-lc-for-802-11-pdf.pdf)

`tests/new-entrances.test.js` で６場面の正誤と保存形式を検証し、既存の模型で衛星の数値と遮蔽・反射の判定を照合した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-propagation-paths.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-propagation-paths.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for Japanese fantasy education adventure CSQuest, a fresh high mountain observation terrace at evening. Use the project-owned reference only for Alto's dark hair, blue tunic, ochre scarf, and detailed watercolor anime storybook style. Alto and another relay keeper adjust an angled brass reflector and a small visibly lit optical lantern on the stone parapet, as a copper dish points upward into a clear starry sky. Far below lie mountain ridges and one distant village safely receiving a signal, suggested only by a lantern in a distant tower. Warm human expressions, rich blue sky and natural lantern light, no diagram beams, text, letters, labels, numbers, interface or watermark.

</details>
