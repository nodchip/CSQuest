# SEC-Crypto：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.260–261。[既存調査](sec-crypto.md)の教材・検証と照合した。列挙例が多い 12–15 は、その例を個別に追跡する。子項目の存在は原典が例のすべてを必須としているという意味ではない。自由な説明や実際に暗号プログラムを書く能力は直接評価しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | アルゴリズム・応用・数学の観点の違い | 検証済み | 前提と根拠、処理手順、実用時の本人確認・鍵管理を別々に調べる |
| 2 | CS Core | 合同算術・整数論・確率・線形代数・有限体・計算量等 | 検証済み | 法５の逆元と線形変換、ユークリッド法の３照合、独立な確率と探索規模の伸びを比較 |
| 3 | CS Core | 共通鍵と公開鍵の基本 | 検証済み | 共通秘密、公開と秘密の鍵の対、暗号化・復号・本人の確認を区別 |
| 4 | CS Core | 共通鍵・公開鍵暗号、ハッシュ、メッセージ認証 | 検証済み | 標準のAES-GCMとHMACの固定照合、ハッシュや公開鍵での処理との目的の違いを評価 |
| 5 | CS Core | シフト・置換・転置等の古典暗号 | 検証済み | 循環シフト・一般の置換・位置の転置を操作し、符号帳と機械を用途の違いとして比較 |
| 6 | CS Core | ケルクホフスの原理と検証されたライブラリ | 検証済み | 公開された方式、秘密鍵、広く検証されたライブラリと運用の境界を選ぶ |
| 7 | CS Core | 通信・電子通貨・認証・投票等への応用 | 検証済み | 通信・メール・認証・機器登録・電子通貨・投票・存在を目立たなくする手段を目的別に比較 |
| 8 | KA Core | 素数・因数分解・楕円曲線 | 検証済み | 素数で作る積と素体上の点の条件・加法を数値で照合し、困難とされる問題の違いを読む |
| 9 | KA Core | 共通鍵方式・線形／差分解析・DES・AES | 検証済み | 代入・拡散の役割、AESのラウンドとDESの歴史的な違い、解析で注目する性質を比較 |
| 10 | KA Core | 公開鍵方式：Diffie–Hellman と RSA | 検証済み | X25519の実行で鍵合意を確認し、RSAの用途・因数分解への依存と公開値を確認する条件を比較 |
| 11 | KA Core | ハッシュ・署名による完全性と認証 | 検証済み | 期待したハッシュ、本人に結び付く署名、実Ed25519の正常例と別本文での拒否を判定 |
| 12a | KA Core・例 | チャレンジ・レスポンス認証 | 検証済み | 新しい問い、秘密を示さない証明、約束、秘匿転送、秘密計算、ハッシュと秘密分散の性質・用途を1344と1345の二依頼で照合 |
| 12b | KA Core・例 | ゼロ知識プロトコル | 検証済み | 1344で秘密の根拠を明かさない証明の用途を確認 |
| 12c | KA Core・例 | コミットメント | 検証済み | 1344で隠蔽性と束縛性を組み合わせて判断 |
| 12d | KA Core・例 | 秘匿転送 | 検証済み | 1345で選んだ値と選択を知る範囲を区別 |
| 12e | KA Core・例 | 秘密計算・複数主体の計算 | 検証済み | 1345で個々の入力と共同の合計から分かる範囲を判断 |
| 12f | KA Core・例 | ハッシュ関数 | 検証済み | 1345で比較値による照合と復元の違いを比較 |
| 12g | KA Core・例 | 秘密分散と応用 | 検証済み | 1345で法11の二つの札から位置０の４を復元 |
| 13a | KA Core・例 | 署名への選択メッセージ攻撃 | 検証済み | 公開の署名を見られる相手を前提にした設計、衝突確率、外部観測と故障時の再検証を防御側から判断 |
| 13b | KA Core・例 | 誕生日攻撃 | 検証済み | ８種類に三回割り当てた衝突確率22/64と１組の確率を比較 |
| 13c | KA Core・例 | サイドチャネル | 検証済み | 外から見える時間と秘密の関係を考え、実装を評価する方針を選択 |
| 13d | KA Core・例 | 故障注入攻撃 | 検証済み | すでに観測された故障記録から、検証に失敗した出力を渡さない防御を選択 |
| 14a | KA Core・例 | 量子暗号 | 検証済み | BB84型の基底と試料の照合、認証された経路、実ML-KEMと移行を比較 |
| 14b | KA Core・例 | 耐量子暗号 | 検証済み | 通常の計算機で実行したML-KEM-768の一致と、鍵確立・署名・移行の役割を確認 |
| 15a | KA Core・例 | ブロックチェーン | 検証済み | ハッシュによる連鎖、異なった履歴の選択、署名と未使用の取引記録の検査を比べる |
| 15b | KA Core・例 | 暗号資産 | 検証済み | 取引署名と未使用の記録を両方照合し、既使用記録を拒否する |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 安全性とプライバシーを支える暗号の役割を説明 | ゲーム内の代替評価を検証済み | 同じ秘密での保護、受取人だけの復号、別の認証、収集自体の制限を選ぶ |
| 2 | CS Core | 独自暗号を考案する危険を議論 | ゲーム内の代替評価を検証済み | 独自方式の根拠不足と実装・運用の誤りの可能性を比較する |
| 3 | CS Core | 素数の重要性と暗号での利用 | ゲーム内の代替評価を検証済み | RSAの素因子と法の準備、曲線の計算で用いる素体を区別し、玩具サイズの限界を選ぶ |
| 4 | CS Core | 古典暗号の実装と暗号解析 | ゲーム内の代替評価を検証済み | 小さいシフトと位置の入替えを選び、繰り返しや長さから候補を照らし合わせる |
| 5 | KA Core | 鍵の安全な管理を説明 | ゲーム内の代替評価を検証済み | 生成・安全な保管と配布・有効期限・漏えい時の取消と切替、公開検証情報と復号用の旧鍵を比較 |
| 6 | KA Core | 暗号方式の時間・領域性能を比較 | ゲーム内の代替評価を検証済み | 同じ端末・入力・保護目的の実測で中央値と範囲、出力長と領域測定の違いを判断 |
| 7 | KA Core | 現代の共通鍵暗号と暗号解析を議論 | ゲーム内の代替評価を検証済み | 固定の関係と入力差の偏り、公開の安全性評価、現行方式を選ぶ判断を行う |
| 8 | KA Core | 現代の公開鍵暗号と暗号解析を議論 | ゲーム内の代替評価を検証済み | RSAと曲線の鍵合意の目的と前提、実装や相手確認が弱ければ保護を失う場合を説明から選ぶ |
| 9 | KA Core | 暗号アルゴリズムの安全性を比較 | ゲーム内の代替評価を検証済み | 比較する機密性と完全性、予測される再送への対策、用途ごとの認証の根拠を選ぶ |
| 10 | KA Core | 鍵交換と失敗を軽減する方法を説明 | ゲーム内の代替評価を検証済み | X25519で同じ32バイトを得た結果と、相手・やり取り・用途の認証を別に選ぶ |
| 11 | KA Core | 暗号の部品とプロトコルの実用例を説明 | ゲーム内の代替評価を検証済み | 利用の例から認証する相手、保護する区間、署名、秘密、複数の要件を選ぶ |
| 12 | KA Core | 量子暗号と量子計算の影響を議論 | ゲーム内の代替評価を検証済み | 測定・基底の照合と誤りの検査、RSA・楕円曲線への影響、耐量子の鍵共有と署名を選び分ける |

600〜603の Web Crypto は実験用の固定データまたは一時鍵を使う。602・603の本人と公開鍵の対応、616の確認済み鍵と暗号の正しい動作は模型の仮定であり、実際の本人認証・鍵管理や安全性の証明ではない。既知の試験値、操作・保存の検査と各例の出典・前提は [詳細](sec-crypto.md)に記す。

依頼989は [Stanford の秘匿転送の説明](https://crypto.stanford.edu/pbc/notes/crypto/ot.html) と [Virginia の講義ノート](https://www.cs.virginia.edu/~evans/courses/crypto-notes.pdf) の RSA を用いた導入を参考とする。法55、指数３と27、２つの固定された公開印を使い、選択した値の復元と、秘密を０〜54から一様に選んだ場合の送信側から見た依頼値を比較する。実際の３候補では両選択の依頼値が重ならず、選択が分かる。小さい法は全探索で他方も読める。実装は教育用の模型であり、安全な秘匿転送、実用の乱数、敵対的な参加者、完全な安全性証明は評価しない。`tests/oblivious-transfer.test.js` は両選択と全55通りについて復元、依頼値の分布、総当たり、保存と達成を検査する。

依頼990は989の依頼値について、限定された秘密候補や選択の事前割合が推測に与える影響を比較する。条件付き確率の仮定・検証と限界は [MSF-Probability](coverage-msf-probability.md) を参照。実用の秘匿転送の安全性を証明しない。

依頼991は [UCF の転置暗号の講義](https://www.cs.ucf.edu/~dmarino/ucf/cis3362/lectures/newlecs/Transposition.pdf) を参考に、２行４列の印を列ごとに上から読み、列順を操作する。異なる列では一致する順番は１通り、同じ内容の列を含む固定例では２通りあり、いずれも印の個数は変わらない。短い固定例であり、一般の暗号解析、実装、通信の安全性は評価しない。`tests/transposition-route.test.js` は両巻の全24通りの印の保存、一致する順番、途中記録・達成を検査する。

依頼992は991の列読みを逆にたどり、既知の鍵の順に２印ずつ列へ戻してから行ごとに読む。２行４列の固定例で、同じ内容の列がある場合も、与えられた鍵どおりに置いたかを確認する。[UCF の転置暗号の講義](https://www.cs.ucf.edu/~dmarino/ucf/cis3362/lectures/newlecs/Transposition.pdf) を参照。任意の長さ、鍵を知らない場合の一般的な解析、実用の安全性や実コードの作成は評価しない。`tests/transposition-decipher.test.js` で２巻の全24列順の暗号化・復号、鍵の検査と途中記録・達成を検証する。

依頼1032は法55の教科書的な RSA を用い、３×27 が法40で１、２の３乗が法55で８、８の27乗が法55で２となる例と、公開鍵と受取人の対応確認を関連付ける。[Cambridge の講義](https://www.cl.cam.ac.uk/teaching/2627/Crypto/)と [NIST の鍵管理](https://csrc.nist.gov/projects/key-management/faqs)を参照。小さい鍵、パディングのない模型であり、実際の通信や安全性の証明、本人確認の実施、一般の暗号の数学は評価しない。`tests/crypto-perspectives.test.js` で計算、選択肢、保存と達成を検査する。

依頼1271は [NIST の GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)と [Web Crypto の暗号化](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt)を参照し、公開された固定鍵・印と１バイトの実験で AES-CTR と AES-GCM の改ざん・再送への反応を比較する。`tests/crypto-mode-compare.test.js` は Node の Web Crypto で実際の復号・拒否・再送を検査する。CTR に別の認証を組み合わせる方式、鍵と印の安全な管理、本人確認、再送防止、一般の安全性は評価しない。

操作、検証、評価の範囲は[封印の決まりを調べられるようにし、鍵は別に守ろう](workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key-audit.md)を参照。

操作、検証、評価の範囲は[封印の計算で、余りと行列と確率を使い分けよう](workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing-audit.md)を参照。

操作、検証、評価の範囲は[素数で作る数と、曲線の点を足してできる数を比べよう](workshop-compare-small-primes-and-curve-points-used-in-public-key-systems-audit.md)を参照。

操作、検証、評価の範囲は[船の連絡を守る鍵を、誰が持つか決めよう](workshop-choose-which-party-holds-the-key-for-a-private-ferry-message-audit.md)を参照。

操作、検証、評価の範囲は[封じた手紙が変わっていないか、受け取る前に確かめよう](workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash-audit.md)を参照。

操作、検証、評価の範囲は[祭りの文字遊びを、字の置換と場所の入替えで解こう](workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions-audit.md)を参照。

操作、検証、評価の範囲は[手紙、取引、投票で、封印がどんな役に立つか考えよう](workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots-audit.md)を参照。

操作、検証、評価の範囲は[なくした鍵の使用を止め、これから届く手紙を守ろう](workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification-audit.md)を参照。

操作、検証、評価の範囲は[共通鍵の方式が、いくつもの操作を重ねる理由を知ろう](workshop-compare-symmetric-round-structure-and-choose-a-current-standard-audit.md)を参照。

操作、検証、評価の範囲は[離れた港と同じ鍵ができても、話し相手を確かめよう](workshop-confirm-key-agreement-and-authenticate-the-other-station-audit.md)を参照。

操作、検証、評価の範囲は[荷の連絡が変わっていないことと、誰の署名かを確かめよう](workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature-audit.md)を参照。

操作、検証、評価の範囲は[秘密を見せずに持っていることを示し、後出しできないようにしよう](workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret-audit.md)を参照。

操作、検証、評価の範囲は[役割に合う秘密の道具を選び、二人の札で封印を開こう](workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares-audit.md)を参照。

操作、検証、評価の範囲は[封印から出た結果を、外から見える情報や部品の異常と合わせて確かめよう](workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results-audit.md)を参照。

操作、検証、評価の範囲は[光で確かめる鍵の分配と、耐量子の計算を比べよう](workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation-audit.md)を参照。

操作、検証、評価の範囲は[取引の記録を比べ、同じ持ち分を二度渡さないようにしよう](workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history-audit.md)を参照。

操作、検証、評価の範囲は[同じ大きさの手紙で、封印にかかる時間と出来上がる長さを比べよう](workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench-audit.md)を参照。
