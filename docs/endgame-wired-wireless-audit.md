# 塔へつながる線と風に知らせを送る

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200頁、NC-SingleHop の KA Core トピック4と学習成果4に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 操作で確かめること |
| --- | --- |
| Ethernet の MAC フレーム | タグのない ARP の例で、宛先、送信元、EtherType 0806、データとパディング、FCS の順に並べる。 |
| フレーム長 | ARP の28バイトに18バイトを追加する。宛先から種類までの14バイトと FCS の４バイトを含めると64バイト。 |
| FCS の不一致 | 送信時の CRC-32 が C0018DF7、受信側での再計算値が B706BD61 なのでフレームを捨てる。 |
| 全二重と半二重 | スイッチへの専用全二重接続では両方向に同時送信でき、共有半二重の CSMA/CD は使わない。 |
| Wi-Fi の待ち枠 | 伝送中に待ち時間の減算を止め、無線が必要な時間だけ空いてから残りを数える。 |
| 隠れ端末 | ２台が互いの送信を聞けなくても、共通のアクセスポイントで信号が重なる場合がある。 |
| Wi-Fi の確認応答 | 確認が期限までになければ成功未確認。上限までの再試行でも無線を使う順番を守る。 |
| 接続先の切り替え | 範囲外に移動したら、利用可能なアクセスポイントを探して接続する。切り替え時に通信は途切れ得る。 |

FCS を計算する試しの知らせは、宛先 FF:FF:FF:FF:FF:FF、送信元 02:00:00:00:00:0A、ARP で 192.0.2.1 から 192.0.2.2 を問い合わせ、18バイトのゼロで埋めた60バイトを対象にする。送信前と受信後の CRC-32 をその場で計算する。末尾のパディング１ビットを変えると検査値が変わる。値は32ビット整数の16進表示で、伝送上のバイト順やビット順は設問の外。Wi-Fi は基本的な競合と個別宛て確認応答の例を扱う。 [IEEE 802.3](https://standards.ieee.org/ieee/802.3/10422/) · [IEEE 802.3 MAC フレームの記述](https://s3-us-west-1.amazonaws.com/ptab-filings%2FIPR2025-00835%2F1007) · [IEEE 802.11 作業部会の DCF 案](https://www.ieee802.org/11/Documents/DocumentArchives/1995_docs/1195183_scan.pdf) · [Cisco のフレーム間隔と再試行の資料](https://www.cisco.com/c/dam/en/us/td/docs/wireless/controller/technotes/8-5/cisco-enterprise-mobility-design-guide-8-5.pdf)

学習成果4の自由な説明に代えて、Ethernet の欄を並べ、長さと検査値を計算する。全二重と半二重、無線で待つ条件、受信の確認と接続先の切り替えで、結果がどう変わるか観察する。NIC の実装、電気・光の信号処理、フレームを実回線で測る操作、Wi-Fi の接続時の認証や高度なスケジューリングは未評価。

`tests/tower-interactive.test.js` で実際の操作列から８場面の観察と進行を検証した。従来の例の検査値と保存形式は `tests/new-entrances.test.js`、開放は `tests/tower-gate-quest-groups.test.js` で照合した。幅390px・1280pxと補助幅213px・1200pxのローカルのEdgeで、札の順、検査値、保存・再開、解説と結末を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-wired-wireless.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original widescreen 16:9 ending art for Japanese fantasy learning adventure CSQuest. Use the project-owned illustration only for Alto's dark tousled hair, blue tunic, ochre scarf and art style. In a new evening scene at an open-air village relay pavilion, Alto and a mechanic finish connecting a short copper cable into a carved wooden signal switch at a table, while a travelling courier outside the covered patio holds up a glowing hand-held crystal toward a modest bronze antenna on the roof. The two paths meet at the relay pavilion. Textured storybook watercolor anime, autumn tree silhouettes and amber lamplight, visible genuine character gestures, distinctly different camera composition. No readable markings, words, numbers, logos, icons, diagram, interface or watermark.

</details>
