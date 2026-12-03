# 二つの学び舎に知らせを届ける

手紙の口と組を替え、移動先や止まる場所を観察する。三角の一方を止める場合、予備の口の役目が変わる場合、二つの学び舎の通数が重なる場合を比較する。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200頁、NC-SingleHop の KA Core トピック5・6と学習成果5・6に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 操作で確かめること |
| --- | --- |
| 未登録宛先 | VLAN 10 の口１で送信元Ａを覚え、同じ VLAN の口２へ転送する。 |
| 登録済み宛先 | 口２の送信元Ｂを覚え、宛先Ａには表にある口１だけを使う。 |
| タグ付き区間 | VLAN 10 をタグで運び、受信スイッチの VLAN 10 の端末側ポートからタグなしで渡す。 |
| 三角形の全域木 | 費用が等しい例では、最小の識別番号のＡが根。Ｂ・Ｃは直接Ａへつなぎ、Ｂ・Ｃ間のＣ側が転送しない。 |
| 全域木の切り替え | Ａ・Ｃ間の故障後、再計算を終えるとＣはＢ経由でＡへ届く。 |
| キャンパスの３層 | 端末からアクセス、集約、コアの順にたどる。 |
| 予備線と装置の故障 | 上り線１本の故障には予備線が使える。２本が同じ集約塔を通る例では、集約塔の故障で両方の学び舎が書庫へ届かなくなる。 |
| 集約線の負荷 | 毎秒６通の流れ２つが毎秒10通の上り線に集まると混み、持続すれば待ち列が満杯になる場合がある。 |
| 増設の検討 | 階層、障害の範囲、容量を確かめる。レイヤー２の予備線では転送の輪も確認する。 |

タグ付き区間の VLAN 10・20 は双方で同じ番号のまま運ぶ構成とする。全域木は１つのインスタンスについて、BPDU の交換で各装置が比較に必要な情報を得た後を扱う。再収束時間、BPDU の形式と交換手順、複数インスタンス、実機の構成は評価しない。３層キャンパス LAN の例に絞り、データセンターの構成、実際の性能、障害時の自動切り替えの実装は未評価。 [Cisco の STP 設定資料](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst3850/software/release/16-1/configuration_guide/b_161_consolidated_3850_cg/b_161_consolidated_3850_cg_chapter_0100111.pdf) · [キャンパス LAN 設計資料](https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html)

学習成果5・6の自由な説明に代えて、処理や層を順に並べ、転送先と故障の影響を選ぶ。

`tests/new-entrances.test.js` で９場面の正誤と保存形式を確認し、VLAN・全域木・冗長経路の既存モデルを使って結果を照合した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-campus-lan.playwright.js` では検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、順序の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-campus-lan.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 fantasy ending artwork for Japanese educational adventure CSQuest. Use the project-owned image only as a reference for Alto's blue tunic, ochre scarf, tousled black hair and textured watercolor anime finish. New perspective on an old mountain academy quadrangle at golden hour: Alto and an academy steward smile from a high stone gallery as two separate copper conduits on opposite sides of the courtyard connect small teaching buildings with a tall central relay tower. The near conduit is safely coiled for maintenance next to a lantern, and a courier is arriving along the other side. Warm autumn afternoon, architectural depth, stone and copper material detail, no text, numbers, signage, interface, schematic overlay or watermark.

</details>
