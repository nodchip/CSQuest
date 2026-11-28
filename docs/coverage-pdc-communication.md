# PDC-Communication：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.220–222。原典の番号を保ち、[通信分野の記録](pdc-communication.md)と関連する実装・テスト、[分散データの記録](dm-distributed.md)を照合した。区分と状態は[追跡方法](coverage-status.md)に従う。原典の KA Core 5 は列挙項目から１つ以上を選ぶ構成だが、本作の目標では各項目を追跡する。親項目と子項目の行を足して完成率にはしない。

## トピック

| 原典番号 | 区分 | 内容の要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1a | CS Core | 通信路、共有・異種メモリ、データストア | 検証済み | 値を送信時に写す通信路、同じ場所の共有、名前付きの写しの読み方を比較。異種メモリは計算機間の明示的な転送の依頼と合わせる。 |
| 1b | CS Core | ハードウェア、接続、プロトコル、言語への依存 | 検証済み | バイト転送、通信グループ、遠隔呼出しを区別し、装置と接続、上位の形式とAPIの選択を確認する。 |
| 2a | CS Core | 主体間の明示的な通信路 | 検証済み | 西と東の窓口、内容を写す送信と一通の受信を具体化する。 |
| 2b | CS Core | ソケット、MPI、RPC 等の API | 検証済み | ローカルTCPとJSON-RPCの依頼・応答を照合し、MPIのグループ・ランク・タグを固定模型で操作する。 |
| 2c | CS Core | I/O 通信路の API | 検証済み | パイプの非ブロッキングと読み取り上限、データが残る閉鎖とEOFを比較する。 |
| 3a | CS Core | 共有メモリと異種メモリ間の転送 | 検証済み | CPU側とGPU側の記憶の違い、必要な入力と中間値の転送、共有メモリの依頼と対照。 |
| 3b | CS Core | 階層・共有範囲・局所性・偽共有 | 検証済み | 64バイトの行の例と、書く変数を分けただけでは行が分かれない場合を確認。 |
| 3c | CS Core | 原子性の限界、一貫性、局所順序 | 検証済み | 各場所の原子的操作と全体順、局所順、保留を区別する。 |
| 4a | CS Core | 協調して維持する map 等のデータ構造 | 検証済み | キーごとに値を保持し、同じキーを二人で変更する時に版を照合する。 |
| 4b | CS Core | 所有、共有、分割、複製、不変、版管理 | 検証済み | 変更する役と保持する棚を分け、範囲の分割・複製・過去の不変な版を比較する。 |
| 5a | KA Core | 単送・多送・中継と経路 | 検証済み | 一つの担当と複数の指定した担当を比較し、木の役割の中継で転送先を区別する。 |
| 5b | KA Core | 順序、一貫性、冪等性、通信と計算の重なり | 検証済み | 複数の問い合わせとローカル作業の重なり、IDと結果の対応、同じ依頼の再確認と集約を扱う。 |
| 5c | KA Core | 遅延、帯域、競合、進行と信頼性 | 検証済み | 固定サイズの到達時間、転送量、期限、欠けた応答を区別。実通信の競合や再送は評価しない。 |
| 5d | KA Core | 完全性、機密性、認証、認可 | 検証済み | 接続相手と保護された経路、利用者の認証と読取りの認可を区別する。 |
| 5e | KA Core | 形式、整列化、検証、暗号化、圧縮 | 検証済み | 二バイトの長さとバイト順、gzipの往復、受信時の長さ・形式・展開量、暗号化との差を選ぶ。 |
| 5f | KA Core | 接続、バッファ、飽和時の待機・破棄、流量 | 検証済み | 一人の送り手と受付を結んだ固定場面で、棚容量0または2と、満員時の残し方・流量を比較する。 |
| 5g | KA Core | 多重化、完了・スケジューラ、非同期 API | 検証済み | 二つの接続について選択・振り分け、通知後に空の場合と非同期の保留・完了を比較する。 |
| 5h | KA Core | 通信路の形式化と解析 | 検証済み | 活動の位置の組と合う送受信を状態・遷移として比較。送信同士の停止と正常終了を区別する。 |
| 5i | KA Core | 待ち行列理論による性能予測 | 検証済み | M/M/1/Kと無限の場合を比較。状態の割合、受入れ率、滞在時間、満員時の拒否を計算する。 |
| 5j | KA Core | 逐次一貫性と release/acquire | 検証済み | 逐次一貫な六通りの並びと非逐次一貫の模型、公開の条件を比較する。 |
| 5k | KA Core | 共有データの解放と参照管理 | 検証済み | 所有する参照・弱い参照・削除後の回収を区別し、参照数と安全な時点を待つ方式を比較する。 |
| 5l | KA Core | データ配置・転送、局所性、通信量の削減 | 検証済み | 行ごとの並びと項目ごとの並び、GPUに中間結果を保つ実測、転送や計算を重ねる余地を比較。 |
| 5m | KA Core | 分散共有メモリ、RDMA | 検証済み | 登録する範囲と許可、完了と通知、共有されたように見える記憶と写しの更新を扱う。 |
| 5n | KA Core | ストアの原子性、線形化可能性、因果順序、結果整合性等 | 検証済み | 更新と読取りの実時間、因果の依存、複製と版の解決、複数更新の取引を区別する。 |
| 5o | KA Core | 分断・部分障害・投票・合意プロトコル | 検証済み | 過半数の共通部分、部分障害での継続、Raft と Paxos で以前の決定を守る規則を比較する。 |
| 5p | KA Core | 一貫性・可用性・分断への耐性の兼ね合い | 検証済み | 更新が完了してからの分断先の読取りを比較し、線形化と全要求への応答を同時に保証できない条件を選ぶ。 |
| 5q | KA Core | ビザンチン障害、信頼、proof of work 等 | 検証済み | 停止と矛盾を区別し、4か所のうち3の組の交わり、作業証明と分岐・仕事量の前提を比べる。 |

## 例示学習成果

原典の区分を保持する。コードを書く成果は、対応する操作があっても実プログラムの作成能力を直接評価しない。

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 伝言、共有変数、分散共有 map の類似点と違い | ゲーム内の代替評価を検証済み | `forge-process-communication` で１を渡す伝言、共有変数、非同期複製されたキーの再読と更新反映の違いを選ぶ。自由な説明は評価外。 |
| 2 | KA Core | データを作業者に分け結果を集約するプログラム | ゲーム内の代替評価を検証済み | 重複しない三つの入力範囲と小計12、10、8の集約を選ぶ。コード作成は評価外。 |
| 3 | KA Core | 複数拠点から取得し集約する並列プログラム | ゲーム内の代替評価を検証済み | 離れた二つの受付へ問い合わせ、手元の作業と重ね、返った合計と部分結果を扱う。コードは評価外。 |
| 4 | KA Core | バッファあり・なしの生産者消費者の性能比較 | ゲーム内の代替評価を検証済み | 同じ到着と処理条件で受付・完了時刻を区別して比較する。自由なコードや実機による測定は評価外。 |
| 5 | KA Core | 通信の安全性が用途に十分か判断 | ゲーム内の代替評価を検証済み | 案内担当にだけ読ませる固定用途で、通信保護・相手と利用者の確認・役割を選ぶ。保管や鍵管理は追加確認。 |
| 6 | KA Core | 逐次一貫性に反するアクセス順の例 | ゲーム内の代替評価を検証済み | 二台の書込み・読取りとそれぞれ0を読む順を操作し、全体順が存在しない根拠を選ぶ。 |
| 7 | KA Core | 待機する送信によるデッドロックの例 | ゲーム内の代替評価を検証済み | 両者の待機する送信と、片方の受信を先にする例を選ぶ。自由な構成は評価外。 |
| 8 | KA Core | 複数ロックの進行不能を避ける手法 | ゲーム内の代替評価を検証済み | 二つの鍵の循環待ちを見つけ、共通の取得順を設計し、公平性と区別する。自由な説明は評価外。 |
| 9 | KA Core | アクセスやメッセージの順序変更を示すプログラム | ゲーム内の代替評価を検証済み | 保留と反映、公開に必要な順序を選ぶ。自由なコードと実機再現は評価外。 |
| 10 | KA Core | 競合率による楽観・保守的制御の比較 | ゲーム内の代替評価を検証済み | 違うキー、同じキーに競合する固定履歴、読み直しと待機を比較。自由に説明する評価は対象外。 |
| 11 | KA Core | 楽観的更新が完了しない例 | ゲーム内の代替評価を検証済み | Bが毎回先に更新しAを失敗させる実行と、有限の観測と無限に続く仮定を区別する。 |
| 12 | KA Core | より拡張性・信頼性・可用性の高いストアへ変更 | ゲーム内の代替評価を検証済み | 一つの記録所を三つの複製に替え、一故障後の継続と過半数を失うと止まる範囲を選択する。自由な変更は評価外。 |
| 13 | KA Core | 複製ストア上で障害時も map を維持するプログラム | ゲーム内の代替評価を検証済み | etcdの単一キーで旧リーダー停止後の読取り7、更新と読取り9、1/3の確定不可を体験する。コードの記述は評価外。 |

台帳は既存の例と不足を記録するもので、原典全体の網羅・教材の正確性・大学水準の深さを証明しない。各模型の前提と個別検証は[通信分野の記録](pdc-communication.md)を参照。

依頼993は [MIT の待ち行列の資料](https://web.mit.edu/dimitrib/www/Queueing_Data_Nets.pdf) を参照し、ポアソン到着・独立な指数処理時間・先着順・１受付・無限バッファを仮定する M/M/1 を扱う。処理率４、到着率１〜５を比較し、定常条件、処理中を含む系内平均、待ち行列だけの平均と Little の法則を区別する。有限時間の実測、有限バッファ、一般の到着・処理分布や複数受付には一般化しない。`tests/queue-model.test.js` は３つの定常値、２つの非定常条件、正答・保存・達成を検査する。

依頼994は固定の４通の到着と処理を６区間進め、各区間の系内通数の合計９通・刻を、完了済みの滞在時間７刻と観測終了時の未完了の経過時間２刻に分ける。有限区間で完了分だけを用いる場合の境界を示す例であり、定常状態の証明、M/M/1 の乱数実験や実環境の観測ではない。`tests/queue-observation.test.js` で６区間の通数、到着・完了・未完了、時間の保存関係と途中記録・達成を検査する。

依頼995では到着率３・サービス率４の１受付について、異なる二つの固定された種と観測時間10・1000の４条件を比較する。到着間隔と処理時間は別の xorshift32 疑似乱数列から逆変換で指数分布の標本を生成し、空の系から事象を追跡する。[Utah のシミュレーション講義](https://www.math.utah.edu/~ethier/5040-sim-lectures1-5.pdf) と [MIT の待ち行列資料](https://web.mit.edu/dimitrib/www/Queueing_Data_Nets.pdf) を参照。表示の丸め、初期過渡、未完了を明示し、有限の４観測を実機測定や精度保証と扱わない。`tests/queue-simulation.test.js` は固定履歴との照合、種の再現・履歴の先頭、到着の保存、観測面積と完了・未完了時間の一致、保存と達成を検査する。

依頼996は受信処理中の１通と受信待ち０・１通を区別し、固定された５通の発生と各刻の受付を追う。満員時には送信側の無制限の保留で先頭を再試行するか、受付に失敗した手紙を破棄するかを比較する。破棄はこの模型で選んだ判断であり、API の失敗が常に自動破棄を意味するわけではない。[Java BlockingQueue の仕様](https://docs.oracle.com/en/java/javase/26/docs/api/java.base/java/util/concurrent/BlockingQueue.html) は待機する put と失敗を返す offer の違いを示す。実 API、ネットワーク障害、送信側の保留容量や一般の流量制御は評価しない。`tests/channel-pressure.test.js` で４条件の各刻に発生済み手紙が重複なく保存・処理・破棄されること、履歴、途中記録と達成を検査する。

依頼997では２通信路の読み取り可能通知、通知後に別の読み手が先に取った場合の非ブロッキング読取りと再試行、非同期操作の保留・別作業・完了通知を固定した３場面で比較する。[Linux select の説明](https://man7.org/linux/man-pages/man2/select.2.html) と [Microsoft の I/O Completion Ports](https://learn.microsoft.com/en-us/windows/win32/fileio/i-o-completion-ports) を参照。操作順と所要刻は模型の条件であり、実際の API に先行確認を必須とする主張ではない。即時完了、EOF、取消し、エラー、実 API・一般のスケジューリングは評価しない。`tests/io-notifications.test.js` は両読取り順、競合・再試行、完了前の取得拒否、履歴復元と達成を検査する。

依頼998は非公開の記録を送る固定用途で、受動的盗聴、鍵差替えを伴う改変、王城のなりすまし、役割のない者の閲覧を別々に比較する。暗号化・改変検出が理想どおり動き、身元確認では正しい鍵が事前に安全に登録されると仮定する。鍵の管理、実装、端末侵害や通信量の漏えいを評価せず、すべての攻撃に対する安全性を証明しない。[NIST の認証](https://csrc.nist.gov/glossary/term/authentication) と [認可](https://csrc.nist.gov/glossary/term/authorization) を参照。`tests/message-protection.test.js` で４つの守りの全16組合せと４場面、保存と達成を検査する。

依頼999は２種類の印を最大８個とする独自の小さな形式で、方式と本文長を１バイトずつ記し、非圧縮と連長符号化のサイズを比較する。受信側は方式、本文長、組、印、展開後の上限を確認してから復元する。形式の一致は本人確認や改変検出を意味せず、実際の暗号は扱わない。[MITRE の長さ不一致](https://cwe.mitre.org/data/definitions/130.html) と [数量の検証](https://cwe.mitre.org/data/definitions/1284.html) を参照。`tests/message-frame.test.js` は長さ０〜８の全511通りの印列と両方式の往復、不正な長さ・組・印・展開上限、保存・達成を検査する。実プロトコル、実際の圧縮形式と安全性は評価しない。

依頼1000は二人が各１回送受信する有限模型で、待ち合わせ式と各方向１通の箱式、二人目の送受信順を比較する。各状態から可能な遷移を列挙し、同一状態をまとめて到達可能状態と完了・デッドロックの経路を求める。[Carnegie Mellon の同期送受信の資料](https://www.cs.cmu.edu/afs/cs/academic/class/15418-s21/www/lectures/rec_05.pdf) を参照。模型に故障・無限の再送・公平性はなく、CSP 言語、実 API や一般の安全性を証明しない。`tests/channel-reachability.test.js` は４条件の状態数・終端と経路、箱容量、途中記録・達成を検査する。

依頼1001は初期値０の原子的な品物と旗について、書き手の品物42・旗１、読み手の旗・品物の順を固定する。旗の release 書込みを acquire 読取りが直接読んだ場合と、初期値を読んだ場合、旗が relaxed の場合を比較する。両変数は原子的で、品物の操作は relaxed、他の書込みはない。[C++ working draft の原子操作順序](https://eel.is/c++draft/atomics.order) と [競合の規則](https://eel.is/c++draft/intro.races) を参照。`tests/release-acquire.test.js` は８組の判定、逐次一貫な順序の全列挙、保存と達成を検査する。固定例の許される結果であり、release sequence 全般、非原子的データ、実機での観測や一般の C++ 実装を評価しない。

依頼1002では1001と同じ２人の操作順で、旗は原子的、品物は原子的または非原子的とする。読み手は旗０でも品物を必ず読み、他の同期や書込みはないと仮定する。release の１を acquire が直接読んだときは品物の書込みが読取りより前に順序付けられ、それ以外で非原子的な品物を使うとデータ競合による未定義動作となる。原子的な品物の場合は競合ではないが同期の有無で許される値が異なる。[C++ working draft の競合の規則](https://eel.is/c++draft/intro.races) と [原子操作順序](https://eel.is/c++draft/atomics.order) を参照。`tests/publication-race.test.js` で８条件と1001の原子的な判定、保存・達成を検査する。固定された無条件読取りの例であり、一般の C++ プログラム、他の同期、実機の動作は評価しない。

依頼816は読み手が目印を公表して先頭を再確認する固定例で、回収済みの参照や回収の延期を扱う。依頼1003は共有欄が一つの所有権を持つ模型で、生の位置の読取り後の回収、同じ鍵による保護、一体の所有権取得が削除より前・後となる４順序を比べる。[C++ working draft の atomic smart pointer](https://eel.is/c++draft/util.smartptr.atomic) と [IBM Research の hazard pointers](https://research.ibm.com/publications/hazard-pointers-safe-memory-reclamation-for-lock-free-objects) を参照。標準では所有数の減少・削除は原子的更新の一部とは限らず、この模型の回収完了時刻は単純化している。実装、ロックフリー性、循環参照や回収の一般的な証明は評価しない。`tests/hazard-reclaim.test.js` と `tests/shared-ownership.test.js` で固定履歴、回収・所有状態、復元と達成を検査する。

依頼1004は通常の RDMA 書込みの固定模型で、接続・送信元登録を済ませ、遠隔の登録範囲・鍵・書込み権限を変えて結果を比較する。成功した送信側の完了確認と受信側アプリへの別の通知・処理を区別し、伝言を受信側が記録に写す模型と比較する。[NVIDIA の RDMA プログラミング資料](https://docs.nvidia.com/rdma-aware-networks-programming-user-manual-1-7.pdf) は通常の write と通知を伴う write with immediate を区別する。実際の API、受信側への通知方式、順序、障害、整合性、メモリー登録の実装や性能は評価しない。`tests/rdma-transfer.test.js` で伝言・書込み、鍵・範囲・権限の失敗、途中記録と達成を検査する。

依頼1005は一つの値と一つの写しに限定し、無効化が遅れる例、書込み完了前に無効化を待つ例、RDMA で更新された元の値とアプリが別に管理する写しを比較する。[UC Berkeley の講義](https://people.eecs.berkeley.edu/~kubitron/courses/cs252-S12/lectures/lec20-sharedmemory3.pdf) は無効化と書込み完了の関係を説明する。[USENIX の論文](https://www.usenix.org/conference/osdi-94/message-driven-relaxed-consistency-software-distributed-shared-memory) はソフトウェア DSM の緩和された整合性を扱う。例は特定の順序に限られ、一般的な線形化可能性や実機のキャッシュ整合性を証明しない。`tests/dsm-cache.test.js` で値と完了時点、途中記録を検査する。

依頼1006は Raft の５塔、任期２の記録Ｘと現在の任期４の記録Ｙについて、代表の知る保存応答と通信の分断・復旧を比較する。[Raft 論文](https://raft.github.io/raft.pdf) §5.3–5.4 の現在任期の記録を過半数で直接確定し、それ以前を間接確定する規則を参照。Ｘが過半数にあるだけでは、この代表は票数だけから確定できない。以前にＸが既に確定済みだったかは不明という設定で、未確定だと断定しない。選挙、RPC の詳細、ログ修復、再起動、全実行や安全性の証明は対象外。`tests/raft-log.test.js` で３つの復旧先、早すぎる確定、通信不能、保存と達成を検査する。

依頼1007は [Raft 論文](https://raft.github.io/raft.pdf) 図２・§5.4.1 の RequestVote に基づき、選挙の任期６で候補と各塔の最後の記録の任期・位置、投票先を比較する。候補が自分に投票し４塔から応答を得る固定例で、記録の任期を優先し、同じ任期なら位置を比較する。別の候補への既投票も考慮する。時間経過・メッセージ損失・再選挙・ログ修復・全実行の安全性は未評価。`tests/raft-vote.test.js` で比較、３場面の投票、誤答、保存・達成を検査する。

依頼1109は [MPI 5.0 の封筒](https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report/node60.htm) と [受信の照合](https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report/node61.htm) に基づき、宛先ランク１への１通に対して通信グループ、送信元とタグを比較する。MPI_ANY_SOURCE・MPI_ANY_TAG に対応する任意指定と、異なるコンテキストが一致しない例を扱う。１通のみで、実 API の呼出し、送信完了・順序・バッファ・障害・取り消しや複数候補は評価しない。`tests/mpi-envelope.test.js` は全54指定の照合と状態・保存・達成を検査する。

依頼1110は [Linux man-pages の pipe](https://man7.org/linux/man-pages/man7/pipe.7.html) と [POSIX read](https://man7.org/linux/man-pages/man3/read.3p.html) を参考に、共有する２書き口と１読み口の模型で、１バイト読取りの待機・EAGAIN、両書き口の閉鎖後の残データと EOF を比較する。読取り操作は各時点の結果の照会で、待機中の実呼出しを保持しない。容量２と各送信１バイトは模型の仮定であり、メッセージ境界・実 API の実行・部分読取り・読み口閉鎖を評価しない。`tests/pipe-eof.test.js` は状態と記録を検査する。

依頼389は待機中の読取りを保持し、書込みや全書き口の閉鎖で完了させる一方向パイプの模型である。1110は各時点の結果を照会して非ブロッキングも比べる。両依頼とも実 API の呼出しを評価しない。

依頼1115は依頼1109の MPI 封筒照合と1110のパイプを再利用する遠征。塔の受信条件を修正して鍵を受け取り、中継所で書き口・待機・EOF を確認して村に進む。`tests/communications-journey.test.js` は場所の進行制約、受信待ちからの再挑戦、各模型の完了と途中記録を検査する。元の模型と同じ前提であり、実 API、通信障害や実行中の待機は評価しない。

依頼 `forge-process-communication` の操作、検証、評価の範囲は[別々の作業場へ結果を届ける](forge-process-communication-audit.md)を参照。

操作、検証、評価の範囲は[三つの受け渡し方を使い分けられました](workshop-choose-how-the-workshops-pass-a-value-audit.md)を参照。

操作、検証、評価の範囲は[離れた計算へ三つの方法で依頼できました](workshop-choose-an-interface-for-a-distant-calculation-audit.md)を参照。

操作、検証、評価の範囲は[伝言口から読み終わりまで確かめられました](workshop-read-the-chute-until-all-its-writers-have-left-audit.md)を参照。

操作、検証、評価の範囲は[使う記録を計算する場所の近くに置けました](workshop-put-each-kind-of-tag-near-the-work-that-uses-it-audit.md)を参照。

操作、検証、評価の範囲は[二つの台で記録の見える順番を確かめられました](workshop-check-when-the-other-bench-can-see-the-writing-audit.md)を参照。

操作、検証、評価の範囲は[工房どうしで帳面の記録を保てました](workshop-keep-each-workshops-place-in-a-shared-record-audit.md)を参照。

操作、検証、評価の範囲は[荷札を三人に分けて、全体の重さが分かりました](workshop-send-separate-tag-piles-and-sum-the-replies-audit.md)を参照。

操作、検証、評価の範囲は[二つの倉庫の報告をあわせて集計できました](workshop-collect-two-depots-reports-without-waiting-in-line-audit.md)を参照。

操作、検証、評価の範囲は[案内担当にだけ記録を安全に届けられました](workshop-let-only-the-authorized-guide-read-the-record-audit.md)を参照。

操作、検証、評価の範囲は[受け取った帳面を安全に開く条件を確かめられました](workshop-pack-the-record-so-the-receiver-can-check-it-audit.md)を参照。

操作、検証、評価の範囲は[読み切れない伝言を待たせる方法を選べました](workshop-make-room-for-the-letters-the-clerk-cannot-read-yet-audit.md)を参照。

操作、検証、評価の範囲は[二つの受け口から、届いた伝言を見分けられました](workshop-watch-two-delivery-slots-with-one-dispatcher-audit.md)を参照。

操作、検証、評価の範囲は[二人の伝言が止まった理由を突き止められました](workshop-find-where-two-blocking-messengers-stop-audit.md)を参照。

操作、検証、評価の範囲は[小さな受付の混雑と受入れを予測できました](workshop-estimate-how-many-letters-a-small-counter-can-keep-audit.md)を参照。

操作、検証、評価の範囲は[二人とも鍵を取って作業を続けられました](workshop-take-both-drawer-keys-in-the-same-order-audit.md)を参照。

操作、検証、評価の範囲は[使っている記録を保ち、読み終えてから回収できました](workshop-keep-the-scroll-while-someone-is-still-reading-it-audit.md)を参照。

操作、検証、評価の範囲は[離れた工房の決められた場所に記録を置けました](workshop-place-a-record-in-the-other-workshops-allowed-tray-audit.md)を参照。

操作、検証、評価の範囲は[帳面を読む順序と写しがそろう条件を確かめられました](workshop-read-the-latest-entries-and-keep-their-causes-audit.md)を参照。

操作、検証、評価の範囲は[記録所の一部が止まっても決めたことを引き継げました](workshop-agree-on-the-entry-after-one-council-room-goes-quiet-audit.md)を参照。

操作、検証、評価の範囲は[橋が使えない間の記録の答え方を決められました](workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut-audit.md)を参照。

操作、検証、評価の範囲は[食い違う返事があっても、信頼の条件を区別できました](workshop-compare-confirmations-when-replies-may-disagree-audit.md)を参照。

操作、検証、評価の範囲は[同じ帳面の変更で、待つ場合とやり直す場合を比べられました](workshop-decide-when-to-wait-and-when-to-retry-an-update-audit.md)を参照。

操作、検証、評価の範囲は[記録所が止まっても、安全に帳面を引き継げました](workshop-keep-the-warehouse-map-after-the-leader-stops-audit.md)を参照。
