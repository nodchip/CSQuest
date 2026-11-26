# 書庫に入る道を分けて守る

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200–201頁、NC-Security の KA Core トピック3a・3bと学習成果2に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| TLS の接続先名 | 信頼できる発行元までたどれても、名前が予定の接続先と違えば送らない。 |
| TLS の鍵の役割 | 証明書を使う構成でサーバーを認証し、合意した鍵から作る共通鍵で通信内容を保護する。 |
| VPN の終点 | トンネルは入口で終わる。編集サーバーまでの保護は認証した TLS、編集の可否は権限で確かめる。 |
| 安全な DNS | DNSSEC はデータの出所と完全性、DNS over TLS は端末と名前解決の窓口の間の暗号化に使う。 |
| 公開窓口の分離 | 公開窓口を DMZ に置き、内部へ必要な通信だけを許す。 |
| ゼロトラスト | 内外の位置だけで信頼を決めず、係と端末の条件を確かめ、アクセスを担当する対象に絞る。 |
| 内容・手がかり・匿名性 | 内容を保護しても通信の時刻などが残り得る。閲覧記録の最小化と、匿名性とは別の通信保護を選ぶ。 |
| 適用後の確認 | 方針を決めて設定し、公開閲覧、許可された編集、権限のない編集の拒否を試す。 |

学習成果2の自由な説明に代えて、対策で守れる範囲を判断し、公開機能と管理機能を分ける確認手順を組み立てる。TLS は通常の証明書認証を使う場合、VPN は入口でトンネルが終わる場合を扱う。実機の構成と実測、暗号プロトコルの実装、安全な経路制御と匿名通信プロトコルの詳細は未評価。 [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html) · [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html) · [RFC 4301](https://www.rfc-editor.org/rfc/rfc4301.html) · [RFC 4033](https://www.rfc-editor.org/rfc/rfc4033.html) · [RFC 7858](https://www.rfc-editor.org/rfc/rfc7858.html) · [NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final)

`tests/new-entrances.test.js` で８場面の正誤と保存形式、`tests/tower-gate-quest-groups.test.js` で開放を検証した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-secure-paths.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-secure-paths.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

A new original 16:9 watercolor anime storybook ending scene for Japanese educational adventure CSQuest. Use project-owned reference only for Alto's black tousled hair, blue tunic, ochre scarf and handmade paper texture. Different composition: viewed from a quiet side courtyard along the stone archive's sheltered passage, Alto watches as a remote visiting archivist presents a small brass seal at a dedicated staffed wicket; nearby the public garden gate remains wide open with people carrying ordinary maps. Two separate pathways in the same architectural scene, lanterns after gentle rain, practical calm atmosphere, no text, numbers, signage, graphics, diagram, interface, logos or watermark.

</details>
