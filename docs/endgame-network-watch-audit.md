# 通信の異変を見張る灯りを整える

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200頁、NC-Security の KA Core トピック2と3cに対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| サービス妨害 | 正規の通信も失敗し、入口回線が満杯のとき、回線を越えた後の遮断では容量を取り戻せない。 |
| 送信元を検査する | 端末に使わせているアドレス範囲を検査し、範囲外を止める。範囲内というだけで個人を認証できない。 |
| 盗聴・改変・通信量の分析 | 通信の写し、内容の変更、時刻と量から分かる情報を区別する。 |
| 違う接続先に届く | 通信を別の宛先へ向けられた可能性を考え、証明書、名前解決、経路の記録を照合する。 |
| ランサムウェアの疑い | 影響を受けた端末を切り離し、担当へ知らせ、証拠と独立した控えを確かめる。 |
| 警告と遮断 | 監視・検知とファイアウォールの許可・拒否を区別し、隔離したおとりとほかの記録を照合する。 |
| 経路の発信元 | ROA が許可する発信元を調べ、不一致の経路を運用方針に従って扱う。 |
| 経路の引き継ぎ | RPKI に基づく発信元検証と BGPsec の署名の役割を区別する。 |
| 経路の調査 | 時刻を合わせて複数地点の記録を照合し、確認できた区間を示す。 |

記録や AS 番号は教材用。二つの経路は同じ宛先範囲を広告し、ほかに一致する ROA はない。BGPsec の例は対応する署名付き経路広告の検証に限る。実システムでの検知、実機の設定、個人の特定、経路広告検証の実装は未評価。 [NIST の侵入検知資料](https://csrc.nist.gov/pubs/sp/800/94/final) · [NIST のファイアウォール資料](https://csrc.nist.gov/pubs/sp/800/41/r1/final) · [CISA のランサムウェア対応資料](https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf) · [RFC 2827](https://www.rfc-editor.org/rfc/rfc2827.html) · [RFC 6811](https://www.rfc-editor.org/rfc/rfc6811.html) · [RFC 9582](https://www.rfc-editor.org/rfc/rfc9582.html) · [RFC 8205](https://www.rfc-editor.org/rfc/rfc8205.html)

`tests/new-entrances.test.js` で９場面の正誤と保存形式、`tests/tower-gate-quest-groups.test.js` で開放を検証した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-network-watch.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-network-watch.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 ending artwork for Japanese fantasy educational adventure CSQuest. Use the project-owned reference for Alto's dark hair, ochre scarf, blue tunic and textured watercolor anime style only. New setting at night in a high relay-watch room, inside a cracked open arched window overlooking the valley. Alto and an older watch keeper are reviewing paper logs next to three small different-colored signal lanterns at a tall desk. Through the opening a well-lit ordinary public road is visible with distant travelers passing peacefully. Steady watch and normal service restored, warm lamplight and cool blue stone, no visible text, numbers, diagram, interface, logos or watermark.

</details>
