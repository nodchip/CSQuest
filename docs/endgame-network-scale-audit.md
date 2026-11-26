# 増えた村を中継網につなぐ

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199–200頁、NC-Routing の KA Core トピック3と学習成果3に対応する。物語の結末後、空の中継塔の「宛先の先頭から道を選ぶ」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| ４村の経路を集約 | 192.0.2.0/26、.64/26、.128/26、.192/26 はそれぞれ64個ずつの連続した範囲で、同じ塔へ向かうので /24 に集約できる。 |
| 東の村の経路を残す | 192.0.2.200 は /26 が優先され東へ、192.0.2.80 は /24 にだけ一致し西へ向かう。経路は４行から２行になる。 |
| 組織間の経路方針 | 同じ宛先への２候補で、通過する AS が多くても、妥当で局所的な優先度が高い経路を選べる。 |
| 撤回後の経路 | 撤回された候補を除き、自分の AS 番号のある候補も外して、有効なもう一方を選ぶ。 |
| 外部 IPv4 アドレスを共有 | ポート4001の返事を、B の内側アドレスとポート1200に戻す。別の端末と同じ外部 IPv4 アドレスを使える。 |
| 変換の状態が消える | 変換の対応も固定設定もなければ、戻りの宛先を決められない。 |
| IPv6 の住所空間 | 省略表記も128ビットを表し、IPv4 の32ビットより広い。IPv4 専用と IPv6 専用の端末の接続には、両者を仲介する仕組みが要る。 |
| 規模拡張の課題を見分ける | CIDR は経路表の規模、BGP は組織間の経路広告と方針、NAT は外部住所の共有、IPv6 は住所空間に対応する。 |

ネットワークのアドレス・AS 番号には文書用の範囲とプライベートアドレスを使う。CIDR の例では、集約範囲の各宛先に対応する細かい経路を西の塔は維持する。BGP の候補は次ホップが解決済みで、AS 経路に自分の番号がある候補を除外する設定とする。NAT はポートも変換する NAPT の例で、UDP の返事が同じ外部の相手から届く。 [RFC 4632 §4–5](https://www.rfc-editor.org/rfc/rfc4632.html) · [RFC 4271 §9.1](https://www.rfc-editor.org/rfc/rfc4271.html#section-9.1) · [RFC 3022 §2](https://www.rfc-editor.org/rfc/rfc3022.html#section-2) · [RFC 4291 §2](https://www.rfc-editor.org/rfc/rfc4291.html#section-2)

学習成果3の代替は、ケースごとの転送先や変更を選び、最後に規模の問題と対応策を結びつけること。経路表の拡大とアドレスの不足を区別して判断できる。自由な説明、機器への設定、経路収束時間の測定、IPv4/IPv6 間の変換の実装、大きな経路表での運用は未評価。

`tests/new-entrances.test.js` で８場面の判定と選択途中の保存形式、`tests/tower-gate-quest-groups.test.js` で開放を検証した。`scripts/story-climax-journey.playwright.js` で新規開始から物語の結末を経て依頼を達成した。`scripts/endgame-network-scale.playwright.js` で、中継塔の先行依頼を達成した検証用の保存データを使い、Edge の幅213・390・1200 pxで誤答時の説明、キー操作、保存・再開、達成ダイアログ、結末絵、達成済み表示を確認した。

結末絵は既存のアルトの絵を参照して生成し、`data/art/result-tower-network-scale.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for Japanese fantasy adventure CSQuest. Use this project-owned reference only for Alto's dark hair, blue tunic, ochre scarf, and textured watercolor storybook style. New composition looking down from an elevated wooden platform onto a broad mountain-valley market where several very different small villages have joined a shared relay network. In the foreground, Alto and a village elder pin colored cords joining clusters of miniature tower markers on a big wooden relief map. In the distance, real watchtowers glow on both sides of the valley, each serving a cluster of village houses. Warm evening light, characterful painted paper, natural cloth and polished wood, no written text, no interface, no numbers, no legend, no logos or watermark.

</details>
