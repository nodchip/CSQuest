# 塔の窓口と伝令をつなぐ

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199頁、NC-Applications の CS Core トピック5と学習成果4を対象とする。空の中継塔の「塔の記録を受け取る」から「塔の窓口と伝令をつなぐ」を開く。旧依頼999のバイト列の模型から途中受信と途中切断のデータを得る。共通の内容は一度だけ数える。

| 場面 | 選ぶ手順と判断 |
| --- | --- |
| TCP の受付を用意 | ソケットを作り、アドレスとポートを `bind` し、`listen` で待ち受け、`accept` で接続済みソケットを得る。 |
| TCP の要求を送る | クライアントがソケットを作り、サーバーの IP とポートへ `connect` し、`sendall` してから `recv` を始める。 |
| まだ本文がそろわない | 受信済みのバイト列を保持し、長さで示された本文の残りを同じ接続から読む。 |
| 本文の途中で受信が終わる | 長さを指定した `recv` が空のバイト列を返したため受信終了と分かる。本文が足りないので途中の要求として打ち切る。 |
| TCP の返事を送る | 接続済みソケットを使って長さ付きの返事を送り、その接続を閉じる。次の受付には待ち受け用のソケットを使う。 |
| UDP で合図に返事をする | ソケットを作って `bind` し、`recvfrom` が返した送信元へ `sendto` する。 |
| UDP の送信が成功する | 送信操作の成功と、相手での受信を区別する。 |

操作名は Python のソケット API を例にした。TCP の１接続で１回の要求と応答を行い、UDP の受信バッファーにはデータグラムが収まるものとする。TCP の受信が終わる場合と異なり、UDP には長さ０のデータグラムもある。この教材では、TCP の途中受信と切断、UDP の１通ごとの送受信を選択で扱う。 [Python Socket Programming HOWTO](https://docs.python.org/3/howto/sockets.html) · [Python socket](https://docs.python.org/3/library/socket.html) · [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html) · [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html)

実装に代えて、クライアントとサーバーの操作の札を並べ、途中受信への分岐を選ぶ。自由なコード記述、実際のソケットの実行・デバッグ、同時接続の処理、UDP の受信バッファーが不足する場合は評価の範囲外。

`tests/new-entrances.test.js` と `tests/message-frame.test.js` で手順の判定と受信の模型を検査した。`scripts/endgame-socket-exchange.playwright.js` で Edge の幅 213・390・1200 px から分類到達、誤答、キーボード、選択順の保存・再開、達成と結末絵の表示を確認した。`scripts/story-climax-journey.playwright.js` では新規開始から結末を経て追加依頼を達成した。

結末絵には既存のアルトの絵を参照し、組み込みの画像生成を使った。保存先は `data/art/result-tower-socket-exchange.webp`。

<details>
<summary>画像生成のプロンプト</summary>

Distinct 16:9 quest ending artwork for the original Japanese fantasy education game CSQuest. Use the provided project-owned illustration for Alto's dark tousled hair, blue tunic, ochre scarf, and warm watercolor-anime storybook style only. Show Alto holding a small newly returned reply slip beside the window of a stone relay room at twilight. A young courier in simple forest-green travelling clothes smiles on the other side of the timber counter, two folded message slips have been neatly paired with their replies on the counter, and a distant relay lamp has just answered across the dusk-blue valley. Warm lamplight and blue twilight, character expressions and clearly visible slips as the focus. Distinct composition, finely grained painted paper, no text, letters, numbers, logos, watermark, interface or diagram.

</details>
