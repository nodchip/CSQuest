# 歩きながら知らせを受け取る

帳面へ届けた区域と現在地を分け、北から南へ移ったあと、更新の前後で呼び出しの結果が変わることを試す。近くの塔を選び直すこと、探す時間とつなぐ手間、前の番号で返事を受け取れる条件を調べる。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=201) 印字201頁、NC-Mobility の KA Core トピック1・2と学習成果1・2に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 操作で確かめること |
| --- | --- |
| セルと周波数 | 干渉を検討し、同じ周波数帯を再利用できる条件を見分ける。 |
| 初期登録と呼び出し | 基地局の情報を見つけ、網へ登録し、あとで登録区域で呼び出す順に並べる。 |
| 登録区域を出る | 北１・北２は同じ登録区域内。区域外の南１へ出る時点で移動に伴う登録更新を行う。 |
| 古い情報での呼び出し | 旧区域だけに呼びかける仮定では、更新前には南の端末に届かない。更新後は南を含む区域で端末を探せる。 |
| 通信中のハンドオーバー | 無線の接続先とデータ経路を次の基地局に切り替える。 |
| Wi-Fi の電波が重なる | 端末が現在の接続で通信できる状態で、別の接続先を候補として探せる。 |
| Wi-Fi の切り替えの補助 | 802.11k の候補情報による探索の補助と、802.11r による高速な切り替えを区別する。 |
| IP ネットワークが変わる | 同じアドレスを使える構成と、別サブネットへ移ってアドレスが変わる構成を比較する。 |

セルラーの例は5Gの登録管理と接続管理を簡略化したもの。認証、定期更新、複数区域への呼び出し再試行、実際の無線資源やハンドオーバーのメッセージ列は未評価。Wi-Fi の例は利用可能な設備の中での選択を扱う。高速切り替えは対応・設定された端末と設備を前提とし、IP サブネット間の移動を引き継ぐ仕組みはモデル化しない。 [ETSI / 3GPP TS 23.501](https://www.etsi.org/deliver/etsi_ts/123500_123599/123501/17.11.00_60/ts_123501v171100p.pdf) · [Cisco の 802.11k/r 資料](https://www.cisco.com/c/en/us/td/docs/wireless/controller/technotes/5700/software/release/ios_xe_33/11rkw_DeploymentGuide/b_802point11rkw_deployment_guide_cisco_ios_xe_release33.pdf)

学習成果1・2の自由な説明に代えて、登録の手順を組み、更新・呼び出し・切り替え・IP 通信の条件を選ぶ。機器の設定や移動時の途切れの実測、無線網の実装は未評価。

`tests/new-entrances.test.js` で８場面の正誤と保存形式を検証し、旧区域での呼び出しと Wi-Fi の切り替えを既存の模型で照合した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-mobile-handoff.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-mobile-handoff.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for the Japanese fantasy learning adventure CSQuest. Project-owned reference only for Alto's dark hair, blue tunic, ochre scarf, and fine textured watercolor storybook style. New composition at a ridge path, seen from behind and slightly to the side, where Alto holds a small glowing portable crystal and walks calmly with a young messenger on a winding path. Two different stone relay towers on opposing hills cast subtle overlapping lantern light on the path, one nestled above a village and the other at the forest edge. A distant watchtower signals further down the route. Cool morning fog and gold sunrise, believable landscape and warm human gestures, no visible radio diagrams, typography, numbers, labels, interface, logos or watermark.

</details>
