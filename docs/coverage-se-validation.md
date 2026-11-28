# SE-Validation：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.246–249。[既存の調査](se-validation.md)と実装を照合。[追跡方法](coverage-status.md)に従う。子項目がある親は重複計上しない。「未照合」は未実装を意味しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応と限界 |
|---|---|---|---|---|
| 1a | CS Core | 仕様に照らす検証 | 検証済み | 改修前後の表示と閉鎖・迂回の仕様を照合 |
| 1b | CS Core | 目的に照らす妥当性確認 | 検証済み | 初めての旅人が用件を達成できたか、条件と結果を判断 |
| 2 | CS Core | 変更後の機能維持と試験 | 検証済み | 追加動作、通常・拒否・旧保存の回帰を分類 |
| 3a | CS Core | 使用性の試験 | 検証済み | 助けなしの達成、時間、迷いと対象の条件を判断 |
| 3b | CS Core | 信頼性の試験 | 検証済み | 通常と中断、試行数と失敗した状態、再現条件を比較 |
| 3c | CS Core | 仕様適合の試験 | 検証済み | 残席と受付の成功・拒否を契約に照合 |
| 3d | CS Core | 性能の試験 | 検証済み | 一定の負荷と応答の分布に基づく基準を選ぶ |
| 3e | CS Core | セキュリティの試験 | 検証済み | 防御側で正式な役割の許可・拒否の期待値を確認 |
| 4a | CS Core | 単体試験 | 検証済み | 一つの規則の初期状態と結果を選ぶ |
| 4b | CS Core | 統合試験 | 検証済み | 受付と保存の境目を試す |
| 4c | CS Core | 妥当性確認 | 検証済み | 旅人の目的に合う受入の条件を区別 |
| 4d | CS Core | システム試験 | 検証済み | 組み上げた画面から保存・再開までの条件を選ぶ |
| 5 | CS Core | 試験と製品コードのスタイル | 検証済み | DAMPとDRYを意図、見える期待、変更する知識で比較 |
| 6a | KA Core | 仕様等から試験を生成 | 検証済み | 状態モデルの遷移、境界と同じ受付の３種類からケースを構成 |
| 6b-i | KA Core | テストマトリクス | 検証済み | 新規・再開、残席、操作環境を組み合わせ、未実施を区別 |
| 6b-ii | KA Core | コードカバレッジ | 検証済み | 実 Node で行100％、分岐50％から100％になった条件を比較 |
| 6b-iii | KA Core | 実行環境のカバレッジ | 検証済み | 実Edge複数幅と未試験ブラウザー・OS・支援を区別 |
| 6c | KA Core | テストデータと入力 | 検証済み | 空き、境界、拒否、旧記録の架空データと期待を選ぶ |
| 7a | KA Core | テスト駆動開発 | 検証済み | 実Node の失敗→合格→再整理後の合格を根拠とする |
| 7b | KA Core | オブジェクト指向・モック・依存性注入 | 検証済み | 共通の契約、複数の実体、外部の代役と呼び出しを調べる |
| 7c | KA Core | ブラックボックスとホワイトボックス | 検証済み | 仕様の境界と実装の分岐から同じ操作への試験を選ぶ |
| 7d | KA Core | 試験ツール・カバレッジ・静的解析・ファジング | 検証済み | 実行と静的検査、カバレッジと安全な自動入力試験の役割を分類 |
| 8a | KA Core | コードレビュー | 検証済み | 具体的な旧保存の入力、期待、影響と修正後の再検証を選ぶ |
| 8b | KA Core | 試験とツールの自動化 | 検証済み | 版と環境、構文→生成→実行、失敗と未実施を明確化 |
| 8c | KA Core | コミット前後の試験 | 検証済み | 速い手元検査と、共有版の端末別・統合の試験を区別 |
| 8d | KA Core | 試験範囲と実行時間の兼ね合い | 検証済み | 2・6・20分の仮定、並行や段階、未実施の範囲を選ぶ |
| 8e | KA Core | 欠陥追跡と再現性 | 検証済み | 再現用の版・初期状態・期待と実際、優先度と再検証を選択 |
| 9a | KA Core | 性能試験・ベンチマーク | 検証済み | 負荷、道具、準備、反復と性能指標に基づく試験を選ぶ |
| 9b | KA Core | 非同期・並列・並行処理 | 検証済み | 到着順・欠落・確定状態を選ぶ |
| 9c | KA Core | 安全性が重要な領域 | 検証済み | 有限な模型の論理、実機の条件・人・故障の別評価を判断 |
| 9d | KA Core | 数値に関する試験 | 検証済み | 浮動小数点、絶対・相対の差、NaNと用途の精度を分離 |
| 10a | Non-core | 静的解析 | 検証済み | 構文と規則の検査を、動作・条件の検査と比較 |
| 10b | Non-core | コードカバレッジ | 検証済み | 行と分岐の割合、期待した結果と実行範囲の区別 |
| 10c | Non-core | ファジング | 検証済み | 安全な数値範囲の自動入力と期待性質、予期した拒否を扱う |
| 10d | Non-core | 動的解析・障害封じ込め | 検証済み | 実行中の診断と、試験環境の分離、残った状態を比較 |
| 10e | Non-core | 記録・欠陥追跡 | 検証済み | 不一致の条件、版、再現、修正と再試験を記録 |
| 11a | Non-core | 欠陥推定と試験終了 | 検証済み | 埋込みと密度、発見確率・０件の限界、終了の判断を選ぶ |
| 11b | Non-core | 乱数・疑似乱数を用いる試験 | 検証済み | 実Pythonの２種・24回の範囲、列の再現と既知の境界を比較 |
| 12a | Non-core | 処理量と遅延 | 検証済み | ４件/８秒とBの3.5・7.5秒の個別の経過を比較 |
| 12b | Non-core | 負荷増大と処理順 | 検証済み | 有限負荷、FIFO/LIFOと負荷変化、未完了と待ち分布を確認 |
| 12c-i | Non-core | Amdahl の法則 | 検証済み | 固定量と逐次割合0.2、4人で2.5を計算 |
| 12c-ii | Non-core | Gustafson の法則 | 検証済み | 増やした仕事と測った逐次割合0.2、4人で3.4を比較 |
| 12c-iii | Non-core | 強・弱スケーリング | 検証済み | 固定総量・固定単位量における時間と効率を比較 |
| 12d | Non-core | 性能指標の特定・測定 | 検証済み | 8192札×2048照合の両方式で正しさと経過時間を実測 |
| 12e-i | Non-core | 計算によるボトルネック | 検証済み | 計算80msの構成で改善の影響を計算 |
| 12e-ii | Non-core | メモリ帯域によるボトルネック | 検証済み | 一定の量と、時間あたりに運べる量の関係を判断 |
| 12e-iii | Non-core | 遅延によるボトルネック | 検証済み | 小量でもある応答の待ちと転送の時間を区別 |
| 12f-i | Non-core | 不確実性の推定 | 検証済み | 実測した８対の差・標準偏差・環境と順序の影響を分類 |
| 12f-ii | Non-core | 信頼区間 | 検証済み | 実SciPyで95％ t 区間を照合し、平均差の推定と仮定を判断 |
| 12g | Non-core | 分析と図示 | 検証済み | 実ブラウザーの８回×２方式、同じ軸、表と中央値を照合 |
| 12h | Non-core | 時間測定の手法 | 検証済み | 実performance.nowを前提に、単調性、束ねた測定、順と準備を扱う |
| 13 | Non-core | 非同期・並行・並列システムの試験 | 検証済み | 固定した順、重複、欠ける場合、制御した試験と反復を比較 |
| 14 | Non-core | コード以外の成果物の検証 | 検証済み | 手引きの表示名・手順・例外と実際の結果、利用目的を照合 |

依頼1047は [ISTQB CTFL シラバス](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) と [NIST IR 8397](https://csrc.nist.gov/pubs/ir/8397/final) を参照。入力 0〜4 に限定した模型で、単一判定の真偽両結果を通過しても欠陥を見逃す例と、修理後の再試験を示す。短絡評価される各条件の網羅や、一般の入力に対する正しさは示さない。検査：`tests/test-gate-battle.test.js`。

依頼1049は [Python の再現性の説明](https://docs.python.org/3/library/random.html#notes-on-reproducibility)と [LLVM libFuzzer](https://llvm.org/docs/LibFuzzer.html) を参照。独自の小さい疑似乱数模型の２つの種と各６回を比較し、同一条件による失敗の再現、入力の絞り込み、修理後の再試験を操作する。種だけであらゆる環境で再現できるとは限らない。実際のツール・真の乱数・一般の試験戦略は扱わない。検査：`tests/random-replay.test.js`。

依頼1050は [Python の浮動小数点解説](https://docs.python.org/3/tutorial/floatingpoint.html)と[近さの判定](https://docs.python.org/3/library/math.html#math.isclose)を参照。小数加算、ゼロ付近、大きい値、NaN を３つの固定基準で比較し、判定の予測・再挑戦と用途に応じた許容幅を扱う。JavaScript の実際の数値演算を使うが、選択した閾値は模型の例で、一般の数値計算の正しさを示さない。検査：`tests/numeric-testing.test.js`。

依頼1051は [GitHub の継続的インテグレーション](https://docs.github.com/en/actions/get-started/continuous-integration)と [Git のフックに関する FAQ](https://git-scm.com/docs/gitfaq#_hooks)を参照。固定された３つの版で、共有前の手元の試験、コミットと共有、共有版の統合試験、修理後の再試験を操作する。手元の合格を記録の前提とするのはこの模型の規則であり、実際の Git の必須条件ではない。検査：`tests/checkpoint-tests.test.js`。

依頼1052は [Cornell の性能とスケーリング](https://www.cs.cornell.edu/~bindel/nmds/00-Background/02-Performance.html)を参照。固定仕事量と１人あたり固定の仕事量について準備・箱の時間・人数を選び、同じ仕事を１人で処理した時間と比較する。逐次準備一定、均等分担、追加費用なしの模型で、実機や一般の速度向上を保証しない。検査：`tests/scaled-speedup.test.js`。

依頼1053は [NERSC の計算と帯域の性能分析](https://docs.nersc.gov/tools/performance/roofline/)と[並列処理と遅延](https://docs.nersc.gov/performance/parallelism/)を参考に、計算・転送・固定の返事待ちを順に足す３つの仮想的な仕事で、各時間を半分にする改善を比較する。Roofline を実装したものではなく、処理の重なりや並列実行、実機測定を扱わない。検査：`tests/latency-bottlenecks.test.js`。

依頼1054は [NIST の対応のある観測](https://www.itl.nist.gov/div898/handbook/prc/section3/prc311.htm)と[平均の信頼区間](https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm)を参照。固定の各５対の記録から差の標本平均・標本標準偏差・95％ t 区間を比較し、独立・同分布・正規性の仮定と途中打切りの限界を示す。実際の性能測定や仮定の成立は検証しない。検査：`tests/paired-benchmark.test.js`。

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応と限界 |
|---|---|---|---|---|
| 1 | CS Core | 試験の重要性を説明 | ゲーム内の代替評価を検証済み | 既存機能に影響する変更と、新しい動作の回帰防止を選ぶ |
| 2 | CS Core | 検証と妥当性確認を区別 | ゲーム内の代替評価を検証済み | 同じ版で仕様の合格と利用目的の未達が共存する理由を選ぶ |
| 3 | CS Core | 試験の異なる目的を説明 | ゲーム内の代替評価を検証済み | ５つの異なる観測と基準を分類し根拠を選ぶ |
| 4 | CS Core | 回帰、単体、統合、システム、受入の各試験を比較 | ゲーム内の代替評価を検証済み | ５種類と試験の目的、レベルと回帰の関係を確認 |
| 5 | KA Core | 試験計画とケース生成の技法を説明 | ゲーム内の代替評価を検証済み | 状態の変化、境界と期待を一緒に選ぶ |
| 6 | KA Core | 中規模コードの試験計画と入力を作成 | ゲーム内の代替評価を検証済み | 連携する３部品の固定マトリクスと試験データを組み立てる |
| 7 | KA Core | 中規模コードの試験計画を実行 | ゲーム内の代替評価を検証済み | 固定の入力を実行し、コード内の範囲と操作環境の範囲・結果を照合 |
| 8 | KA Core | TDD と自動試験の役割を説明 | ゲーム内の代替評価を検証済み | 失敗、最小の修正、整理と同じ自動試験の役割を選ぶ |
| 9 | KA Core | オブジェクト指向の試験の課題を議論 | ゲーム内の代替評価を検証済み | 二実装の契約、個別の状態、選ぶ依存と失敗の試験を判断 |
| 10 | KA Core | モックと依存性注入を説明 | ゲーム内の代替評価を検証済み | 呼ばれ方を検査する代役と、依存の参加方法を選ぶ |
| 11 | KA Core | チームでコードレビューを行う | ゲーム内の代替評価を検証済み | 架空の二つの役割で指摘、対応、確認、合意を操作 |
| 12 | KA Core | 妥当性確認におけるツールの役割を説明 | ゲーム内の代替評価を検証済み | 道具から分かる根拠と、用途を確認する試験の区別を選択 |
| 13 | KA Core | 小規模プロジェクトの試験を自動化 | ゲーム内の代替評価を検証済み | 既定の３段階、入力、結果と失敗の条件を並べる |
| 14 | KA Core | コミット前後のテストの役割と長短を説明 | ゲーム内の代替評価を検証済み | 先に得る結果と共有後の組合せ、版と時間の利点・限界を判断 |
| 15 | KA Core | 試験範囲と実行時間のトレードオフを議論 | ゲーム内の代替評価を検証済み | 10分の枠で優先する証拠、後で行う確認、残るリスクを比較 |
| 16 | KA Core | 欠陥追跡ツールを使用 | ゲーム内の代替評価を検証済み | 固定の報告を作り、再現・修正・検証の状態を操作 |
| 17 | KA Core | 特定分野での試験の限界を議論 | ゲーム内の代替評価を検証済み | 安全や数値の試験と、性能・同期のように入力・環境の不足を判断する |
| 18 | Non-core | 検証・妥当性確認のツールを比較 | ゲーム内の代替評価を検証済み | 静的、カバレッジ、実行時、封じ込めと用途の検査を分類 |
| 19 | Non-core | 複数ツールの利用を自動化 | ゲーム内の代替評価を検証済み | 固定の静的検査と自動入力の実行、合否と条件の記録を選ぶ |
| 20 | Non-core | 試験での乱数の使用方法と時期を説明 | ゲーム内の代替評価を検証済み | 探索、必ず試す条件、同じ入力と環境の再現を選ぶ |
| 21 | Non-core | 欠陥数を推定する方法を説明 | ゲーム内の代替評価を検証済み | 密度と埋込みの計算根拠と、仮定の違いを分類 |
| 22 | Non-core | 欠陥密度・欠陥埋め込みで欠陥数を推定 | ゲーム内の代替評価を検証済み | 20個の全体、埋込みで残り12個。ただし推定と区別 |
| 23 | Non-core | スループットと遅延を説明 | ゲーム内の代替評価を検証済み | 同一の件数と時間、個別遅延の違いを計算・選択 |
| 24 | Non-core | 高速化とスケーリングを説明・計算 | ゲーム内の代替評価を検証済み | 2.5、3.4、0.80の意味と基準の仕事を選ぶ |
| 25 | Non-core | 性能上のボトルネックを説明 | ゲーム内の代替評価を検証済み | ３つの測定と改善後の結果・重なりの範囲を選ぶ |
| 26 | Non-core | ベンチマークの統計的手法と実践を説明 | ゲーム内の代替評価を検証済み | 対応した記録、平均・標本標準偏差・区間と再測定を選ぶ |
| 27 | Non-core | ベンチマークの時間測定と課題を説明 | ゲーム内の代替評価を検証済み | 経過時計、分解能、実行範囲、外からの影響と測り方を比較 |
| 28 | Non-core | 指標選択、ベンチマーク実行、分析・可視化 | ゲーム内の代替評価を検証済み | 固定の２方式を起動し、性能指標、実行、中央値、時刻図を選択・検証 |
| 29 | Non-core | 非同期・並列・並行ソフトウェアの試験技法と課題を説明 | ゲーム内の代替評価を検証済み | 順、欠落、タイミング、条件の再現と有限性を判断 |
| 30 | Non-core | 非同期・並列・並行コードの試験計画を作成 | ゲーム内の代替評価を検証済み | ２メッセージの状態と入力を固定し、６ケースと期待・未実施を選ぶ |
| 31 | Non-core | 非コード成果物の検証手法を説明 | ゲーム内の代替評価を検証済み | 文書・教材の照合、使う人の作業、版の再確認を分類 |

依頼801は架空の４環境×２操作から４試験を選び、２つの固定不具合を観察する。全環境を１回ずつ試しても、他の操作が未実施であることを示す。選べる70通りの４試験について結果と達成条件を検査した。実際のブラウザ・機器、性能測定、実プロジェクトの計画やプログラム作成は評価しない。参考：[ISTQB: 実行環境の組合せ](https://istqb.org/wp-content/uploads/sdm-uploads/ISTQB-CTAL-TA-Syllabus-v4.0-EN-4.pdf)。

2026-11-03 に原典 SE-Validation の該当行と、依頼245・246・329・349・437・656・715の実装および個別テストを照合。依頼349は入力の手動変異であり、自動的なファジング実行を証明しない。依頼656もゲーム内で段階を操作する固定模型であり、実際の CI 設定を評価しない。依頼66・437・715の時間は仮定に基づき、実際のベンチマークではない。関連検査：`tests/test-first.test.js`、`tests/test-double.test.js`、`tests/control-validation.test.js`、`tests/fuzz-symbolic.test.js`、`tests/scaling.test.js`、`tests/pdc-scaling.test.js`、`tests/ci-forge.test.js`、`tests/bottleneck-workshop.test.js`。原典の項目3eは security であり、safety-critical は項目9cで別に追跡する。原典の項目12c-iiiの「Soft and weak scaling」は綴りの揺れがあるため、ここでは関連する成果24や PDC-Evaluation に沿って強・弱スケーリングとして追跡する。

依頼978は [LLVM libFuzzer のコーパスとカバレッジ誘導](https://llvm.org/docs/LibFuzzer.html) を参考に、新しい道を通った入力を後の変異の種に残す手順を操作する。３ビット入力、４種類の道、１ビット反転、故障を種とは別に記録する固定模型である。実際のファザーの自動変異、複雑な入力や実行時計測は扱わない。`tests/fuzz-corpus.test.js` で各道、種の追加、既知の道、故障と履歴の検証を行う。

依頼979は [ISTQB CTFL シラバス](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) の試験の目的と種類を参考に、同じ受付について使用性・信頼性・仕様適合・性能・セキュリティの基準、架空の観測結果、改善と再試験を比較する。人数、回数、時刻と改善後の結果を固定し、各改善が他の性質へ影響しないと仮定する。実利用者・実運用・一般の品質は評価しない。`tests/test-objectives.test.js` は５目的の操作順序、誤判定、誤った改善、再試験と保存履歴を検査する。

依頼1066は [GitHub のレビュー手順](https://docs.github.com/en/pull-requests/concepts/giving-reviews)と [Google のレビュー観点](https://google.github.io/eng-practices/review/reviewer/looking-for.html)を参考に、境界、権限、失敗時の３つの架空変更について、通常と問題の条件の試験、具体的な指摘、修正後の再試験を行う。結果と修正は固定であり、実際のコード実行や他者との協働、欠陥の網羅的検出を評価しない。`tests/peer-review.test.js` で条件、レビューと復元を検査する。

依頼1076は [NASA の MC/DC の説明](https://swehb.nasa.gov/spaces/SWEHBVD/pages/105709626/SWE-219%2B-%2BCode%2BCoverage%2Bfor%2BSafety%2BCritical%2BSoftware)を参考に、要求・水位・センサー有効の３条件がすべて真なら開く固定模型を扱う。全真と各条件だけ偽の４入力で論理上の独立した影響を比較し、３つの欠陥の反例と修理後の同条件の再試験を操作する。`tests/safety-conditions.test.js` は８入力、欠陥、修理と復元を検査する。条件の真偽値は外から与え、実コードの短絡評価、計測された MC/DC、センサーの正確性、実水門の安全性や一般の試験計画は評価しない。

依頼1094は [MIT の待ち行列](https://ocw.mit.edu/courses/1-203j-logistical-and-transportation-planning-methods-fall-2006/a9235f5e4e0aee12a55778e5beaf0ddb_lec5.pdf) と [Google SRE の負荷と待ち行列](https://sre.google/sre-book/addressing-cascading-failures/) を参考に、一定の処理時間と４通の有限履歴で待ち時間と順序を比較する。`tests/load-queue.test.js` は到着・選択・待ちの算定と復元を検査する。有限の混雑を継続的な過負荷や実測と同一視しない。

依頼1094の追加場面は、１刻ごとに８通到着し、処理に２刻かかる有限の履歴を FIFO・LIFO で比較する。４通との比較で古い依頼の待ちと待ち列を確認するが、到着が止まるため無限の飢餓や実測は示さない。旧達成は保持し、追加条件の確認を別に記録する。

依頼1095は [Clang AddressSanitizer の説明](https://clang.llvm.org/docs/AddressSanitizer.html) を参考に、範囲外と解放後アクセスを実行時に検出し最初の検出で停止する固定模型を用いる。別作業場の比較は独立したプロセス・共有状態なしの仮定であり、実ツールの完全な挙動や隔離・安全性を保証しない。`tests/runtime-guard.test.js` は結果・修理順序・復元・停止範囲を検査する。

依頼1096は [Colorado State University の欠陥埋め込みの資料](https://www.cs.colostate.edu/~cs530dl/s25/6b_random.pdf) と [試験有効性の評価に関する報告](https://citeseerx.ist.psu.edu/document?doi=06d966f7cae806d05c7b40ed37833868dc1c4ba9&repid=rep1&type=pdf) を参照。元・追加の欠陥の発見割合が等しい仮定を使い、４個の追加分の発見数が０のとき計算しない。固定模型の真の欠陥数は学習用の種明かしであり、一般には未知。`tests/fault-seeding.test.js` で全16扉集合の発見数と計算・途中記録を検査。実際の欠陥密度、統計的不確実性、実ソフトウェアへの適用や試験終了の決定は評価しない。

依頼1096の追加場面では [NIST の故障・欠陥密度の説明](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir5459.pdf)を参考に、過去の発見数／千行を３千行の新しい道具に当てはめる。観測された発見密度が新しい道具の総欠陥密度に当てはまると仮定した計算であり、未検出・測定条件の違い・不確かさにより実数を保証しない。旧達成は保ち、新条件の確認を別に記録する。

依頼1096の自由な扉の組合せは、その結果に応じた推定値（端数は約２桁）か計算不能を表示する。比較用の回答は太陽・月の試験結果に限定し、正誤の理由を示す。

依頼1097は [MDN の Performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) を用い、この端末で固定探索の２方式を実測する。練習後、同一入力と交互の順序を用いて３対以上を記録し、計時の分解能・実行環境・最適化の影響を説明。位置の合計は簡易確認で各結果の一致の証明ではない。`tests/actual-benchmark.test.js` は探索と時計の差・順序・復元を検査する。実サービス・一般の性能や統計的な信頼性は示さない。

依頼1097の棒図は表示中の全対で共通の最大値を使い、０〜最大で描く。値の表示は小数第３位に丸め、棒は丸め前の値に基づく。試行を追加すると最大値と尺度は変わる。`tests/actual-benchmark.test.js` で共通尺度・全値０・不正値を検査する。

依頼1098は [Google の手順書の指針](https://developers.google.com/style/procedures)を参考に、必要な操作の順序・実際の札名・在庫切れの結果について、手順書と２つの装置状態を照合する。`tests/guide-check.test.js` で鍵、在庫、選択・復元を検査。架空の固定例で、他の障害、実利用者による妥当性確認、実際の文書作成や一般の品質は未評価。

依頼1260は [GitHub Issues の問題追跡](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/quickstart)と [ISTQB の欠陥記録と再試験](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTAL-TM_Syllabus_v3.0_zKjKsaN.pdf) を参考に、３版と３入力の架空の注文札について、報告・確認・別条件の失敗・再修理を追跡する。`tests/defect-tracker.test.js` は各版の正誤、操作順序、再試験と履歴の復元を検査する。外部に報告は送信せず、実際の追跡ツールや任意のプログラム・協働・一般的な正しさは評価しない。

依頼1261は [Carnegie Mellon のオブジェクトと動的呼出し](https://www.cs.cmu.edu/~fp/courses/15312-f02/lectures/19-objects.html)を参考に、親の共通操作から呼ばれる問い合わせを子で変更した２種類の袋を、容量の３状態で試験する。`tests/polymorphic-testing.test.js` は種類・境界・修理後・誤答・復元を検査する。一般の継承階層や複数操作の状態履歴、実テストコードや自由な議論は評価しない。

操作、検証、評価の範囲は[決めた通りに動くかと、旅人が目的を果たせるかを確かめよう](workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need-audit.md)を参照。

操作、検証、評価の範囲は[古い約束を守りながら変更し、読める試験を残そう](workshop-keep-regression-checks-readable-while-the-gate-rules-change-audit.md)を参照。

操作、検証、評価の範囲は[案内が使えるかと、繰り返しても結果が失われないかを分けて調べよう](workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice-audit.md)を参照。

操作、検証、評価の範囲は[仕様、速さ、権限を、それぞれ別の試験で確かめよう](workshop-select-different-tests-for-contracts-speed-and-authorized-access-audit.md)を参照。

操作、検証、評価の範囲は[一つの部品から利用者の受け取りまで、何を試すか選ぼう](workshop-choose-unit-integration-system-acceptance-and-regression-testing-audit.md)を参照。

操作、検証、評価の範囲は[受付の状態をたどり、試す入力と結果を選ぼう](workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries-audit.md)を参照。

操作、検証、評価の範囲は[新規と保存・再開を掛け合わせて、試験用の予約を選ぼう](workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data-audit.md)を参照。

操作、検証、評価の範囲は[試した分岐と、試した環境を別々に数えよう](workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage-audit.md)を参照。

操作、検証、評価の範囲は[同じ自動試験で、修正の前後と整理した後を確かめよう](workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes-audit.md)を参照。

操作、検証、評価の範囲は[同じ種類の道具の違いと、呼んだ相手を別々に試そう](workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators-audit.md)を参照。

操作、検証、評価の範囲は[外から分かる約束と、中の分岐から別の試験を選ぼう](workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check-audit.md)を参照。

操作、検証、評価の範囲は[分岐を通った記録、動かさない検査、入力を変える試験を選ぼう](workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation-audit.md)を参照。

操作、検証、評価の範囲は[仲間と変更を読み、試験で見つけた食い違いを伝えよう](workshop-review-a-route-change-together-using-an-observable-regression-audit.md)を参照。

操作、検証、評価の範囲は[組み立てと試験を繰り返せる順に並べ、どこで止まったか分かるようにしよう](workshop-automate-checks-for-a-small-project-and-report-which-stage-failed-audit.md)を参照。

操作、検証、評価の範囲は[記録する前にすぐ調べ、共有した版でも組み合わせて試そう](workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests-audit.md)を参照。

操作、検証、評価の範囲は[すぐ返したい試験と、広く確かめる試験を使い分けよう](workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence-audit.md)を参照。

操作、検証、評価の範囲は[不具合がどんな条件で起きるかを記録し、直ったことを確かめよう](workshop-record-a-repeatable-reservation-defect-and-verify-its-fix-audit.md)を参照。

操作、検証、評価の範囲は[処理にかかる時間と、知らせが届く順を別の方法で確かめよう](workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains-audit.md)を参照。

操作、検証、評価の範囲は[模型が合格しても、実際の環境や数の誤差で何が残るか調べよう](workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results-audit.md)を参照。

操作、検証、評価の範囲は[動かさず分かること、通った道、失敗を限られた場所で調べる方法を比べよう](workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools-audit.md)を参照。

操作、検証、評価の範囲は[決めた範囲の数を自動で試し、あとで同じ結果を調べられるようにしよう](workshop-automate-bounded-input-tests-and-log-failures-for-replay-audit.md)を参照。

操作、検証、評価の範囲は[見つからなかった欠陥の数を、二つの方法で概算しよう](workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors-audit.md)を参照。

操作、検証、評価の範囲は[試す数を変えながら、同じ失敗をもう一度調べられるようにしよう](workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range-audit.md)を参照。

操作、検証、評価の範囲は[同じ数を処理しても、待つ時間はどう違うか数えよう](workshop-measure-throughput-and-individual-latency-under-two-queue-orders-audit.md)を参照。

操作、検証、評価の範囲は[人数を増やすとどこまで速くなるか、仕事の増やし方を分けて考えよう](workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies-audit.md)を参照。

操作、検証、評価の範囲は[同じ札を一覧と索引で探し、測った時間を図にしよう](workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work-audit.md)を参照。

操作、検証、評価の範囲は[計算、データを運ぶ時間、返事を待つ時間のどれが大きいか調べよう](workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components-audit.md)を参照。

操作、検証、評価の範囲は[繰り返し計測した差から、どれくらいの不確かさがあるか読もう](workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark-audit.md)を参照。

操作、検証、評価の範囲は[時刻の表示と経過時間を分け、短すぎる操作の時間を測ろう](workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations-audit.md)を参照。

操作、検証、評価の範囲は[通知が前後したり二度届いたりしても、同じ状態になるか試そう](workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates-audit.md)を参照。

操作、検証、評価の範囲は[船の手引きを実際の案内と照らし、初めての人が使えるか確認しよう](workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it-audit.md)を参照。
