# 谷を結ぶ経路の決め方を比べる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199–200頁、NC-Routing の KA Core トピック1と学習成果1に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 組織の中と外 | 同じ AS の中で出口へ向かう経路と、別の AS の間で方針を使う経路を分ける。別の規模拡張の依頼でも BGP の優先と撤回を扱う。[規模拡張の依頼](endgame-network-scale-audit.md) |
| 集中型と分散型 | 管理所が経路を計算して配る設計と、各塔が情報を交換して自分で計算する設計を区別する。両方とも各塔が転送する。 |
| 距離ベクトル | 隣のＢへの費用１と、Ｂが知らせる城への費用１を足し、費用５の直通と比較する。 |
| 同時更新と巡回 | Ｂと城の接続断後、直前の通知で同時更新するとＡはＢを、ＢはＡを次の塔に選び得る。 |
| リンクステート | 各塔は同じリンクの地図を持ち、自分を起点に最短経路を求める。ＡからはＢ・Ｃ・城の順で費用４。 |
| 送信元経路 | 入口が通過地点の順を指定し、城に届く前にＣで点検する。 |
| 仮想回線 | 事前に設定されたラベルの表で、受信口とラベルを照合する。南から届いた７を東向きの５に換える。 |
| QoS の制約 | 直列の区間で毎秒通せる数は最小容量、所要時間はここでは遅延の和。北は毎秒３通・４秒、南は毎秒４通・８秒なので、南だけが両方の条件を満たす。 |
| 複数の方式の組み合わせ | 内部の地図と組織間の方針を併用し、中継点の指定と遅延の条件を同じ経路に課せる。 |

距離ベクトルの障害例は古い情報を使った同時更新を仮定し、巡回防止策を適用する前の模型とする。リンクステートは地図の配布を終えた時点を扱う。送信元経路は入口による地点指定、仮想回線は受信口ごとのラベル空間での交換を例にする。QoS の遅延は固定値で、待ち行列や予約は扱わない。 [RIP の距離ベクトル](https://www.rfc-editor.org/rfc/rfc2453.html#section-3.4) · [OSPF の計算](https://www.rfc-editor.org/rfc/rfc2328.html#section-16) · [BGP の経路選択](https://www.rfc-editor.org/rfc/rfc4271.html#section-9.1) · [セグメントルーティング](https://www.rfc-editor.org/rfc/rfc8402.html) · [MPLS のラベル交換](https://www.rfc-editor.org/rfc/rfc3031.html) · [保証型サービス](https://www.rfc-editor.org/rfc/rfc2212.html)

学習成果1の代替は、使う情報、計算する場所、管理組織の境界を見分け、与えられた地図と条件で経路や転送先を選ぶこと。自由な説明、経路制御ソフトウェアの実装、実機への経路設定・ラベル配布、QoS の実測は未評価。

`tests/new-entrances.test.js` で選択の正誤を検査し、距離ベクトルとリンクステートの費用・経路を既存の計算模型と照合した。`tests/tower-gate-quest-groups.test.js` で開放条件を検査した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-routing-choices.playwright.js` では結末後の検証用の保存データから、Edge の幅213・390・1200 px で誤答の説明、キー操作、順序の保存・再開、達成ダイアログと結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-routing-choices.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 quest ending illustration for Japanese fantasy adventure CSQuest. Use the project-owned reference for Alto's black tousled hair, blue tunic, ochre scarf and textured watercolor storybook style only. New scene, composition and angle, at late blue hour overlooking a fork in a steep mountain road. At an outdoor stone relay post, Alto holds up a small blank wooden route token while village couriers have reached a safe worked-out path. One courier guides a medicine cart along the wide lower road toward a lit stone gate, a different walking courier climbs the narrow stepped ridge road toward distant tower lanterns. Quiet relief, foreground expressions and distinct routes apparent, watercolor anime illustration with natural paper texture, stone and cloth details. No modern signage, numbers, written letters, interface, map overlay, emblems or watermark.

</details>
