# 塔の知らせをつなぐ機器

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字198頁、NC-Fundamentals の CS Core トピック6に対応する。空の中継塔の「宛先と送り方を確かめる」から「知らせをつなぐ機器を見分ける」を開く。旧依頼556の送信口と TTL の模型を再利用し、無線端末とアクセスポイントの接続を加えた。共通の内容は一度だけ数える。

| 場面 | 選択と理由 |
| --- | --- |
| 無線端末Ａから有線LAN内の端末Ｂへ | アクセスポイントが無線と有線の間でフレームを渡す。端末ＡとＢは知らせをやり取りするホスト。 |
| ハブを使い、同じLANの端末Ｂへ | ハブは信号を入力以外の両方の口に繰り返す。 |
| スイッチの表にＢの宛先MACがある | Ｂにつながる口だけにフレームを出す。 |
| スイッチの表にＢの宛先MACがない | 同じLANの入力以外の口にフレームを出す。Ｂが返事をすると、送信元MACと入力の口の対応を学習できる。 |
| 端末Ａから別のネットワークの端末Ｃへ | 宛先IPはＣ、最初の区間の宛先MACはルーターの端末Ａ側。 |
| ルーターから端末ＣがいるLANへ | ルーターが宛先IPに従って転送する。新しいフレームには、送信元にルーターの端末Ｃ側のMAC、宛先にＣのMACを入れる。この模型のIPv4のTTLは５から４になる。 |

物理層のリピーター、無線アクセスポイント、同一VLAN内での学習と転送、IPルーターの転送とTTLの処理を照合した。ルーターの両側に別のLANがあり、Ａは利用する次の中継先を決めている例とする。実機の設定、VLANをまたぐ構成、MACアドレスを調べる通信やIPv6は評価の範囲外。 [RFC 2108](https://www.rfc-editor.org/rfc/rfc2108.html) · [Cisco 無線アクセスポイント](https://www.cisco.com/c/en/us/support/docs/smb/wireless/cisco-small-business-100-series-wireless-access-points/smb5530-set-up-a-wireless-network-using-a-wireless-access-point-wap.html) · [Cisco MAC アドレステーブル](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html) · [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812.html)

`tests/network-devices.test.js` と `tests/new-entrances.test.js` で送信口・宛先・TTL と正答判定を検査した。`scripts/endgame-network-devices.playwright.js` でローカルの Edge を使い、幅 213・390・1200 px の分類到達、誤答、キーボード、選択の保存・再開、達成と結末絵の表示を確認した。`scripts/story-climax-journey.playwright.js` では新規開始から結末を経てこの依頼を達成した。

結末絵には既存のアルトの絵を参照し、組み込みの画像生成を使った。保存先は `data/art/result-tower-network-devices.webp`。

<details>
<summary>画像生成のプロンプト</summary>

New landscape 16:9 ending illustration for the original Japanese fantasy education game CSQuest. Use the provided project-owned illustration as a reference for Alto's blue tunic, dark tousled hair, mustard scarf, and warm watercolor anime storybook art. A distinct workshop-like side room of the mountain relay tower: Alto kneels beside a low timber bench, smiling as he sees that a small brass lantern on the bench and a far beacon outside the arch both glow after testing the tower's communications. A small bracket-mounted wireless relay lantern and tidy cloth-wrapped leads between two wooden relay boxes make the near connection visible, and lamps along a different ridge beyond the stone arch suggest a second network. Two separate warm lamps as the focal motif. Daylight with paper grain, coherent fantasy craft props, no labels, letters, numbers, watermark, interface, diagrams or contemporary product branding.

</details>
