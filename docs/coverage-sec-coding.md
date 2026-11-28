# SEC-Coding：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.259–260。[既存調査](sec-coding.md)と教材を照合した。固定模型の操作は、実際の脆弱性評価やコードを書き換える能力を直接評価しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | よくある脆弱性と弱点 | 検証済み | 権限、表示、数量の所見から原因・境界・守る条件を区別する |
| 2 | CS Core | SQL 等へのインジェクション | 検証済み | クエリーの構造と値の境界を見て、パラメーターと構造に使う許可リストを選ぶ |
| 3 | CS Core | XSS と緩和 | 検証済み | 保存・反映・画面内での警告の区別、テキストとして表示する構成、リンク先の構造別の扱いを選ぶ |
| 4 | CS Core | 入力検証とサニタイズ | 検証済み | 型・範囲、正規化する欄、用途別の安全な表示を区別し、受信側で確かめる |
| 5 | CS Core | 型安全と言語 | 検証済み | 整数の変換、参照範囲・寿命、配列を読む失敗、言語で防げない仕様の誤りを区別 |
| 6 | CS Core | 領域外書込み・スタック破壊・整数桁あふれ | 検証済み | 容量計算の桁あふれと領域外書込み、スタック内の書込みの影響を概念で区別し、防ぐ条件を選ぶ |
| 7 | CS Core | 競合状態による安全上の問題 | 検証済み | 確認と更新が別のときの競合を比較し、受理を判定する条件付き更新を選ぶ |
| 8 | KA Core | 非干渉と非推論可能性 | 検証済み | 同じ公開条件での観測の一致と、秘密ごとの観測可能な集合を比較。確率分布の保証を別にする |
| 9 | KA Core | 情報フロー攻撃の防止 | 検証済み | 本文、時刻、理由を含む公開境界で、秘密による差と意図した公開を区別 |
| 10 | KA Core | 防御のための攻撃的手法 | 検証済み | 攻撃を想定した確認、許可と環境の範囲、個人情報の保護、修理後の期待と記録を防御側から選ぶ |
| 11 | KA Core | AI によるマルウェア検知 | 検証済み | 合成済みの特徴・ラベルとしきい値で、見逃し・適合率・確認件数を比較し、別期間の評価を選ぶ |
| 12 | KA Core | ランサムウェアの作成・予防・軽減 | 検証済み | 予防の更新と権限、影響の隔離、保護した写しの復元を判断。作成は代替評価に含めない |
| 13 | KA Core | 外部コンポーネントの安全な利用 | 検証済み | 直接・間接の依存、証明と信頼できる配布の確認、版の追跡を選ぶ |
| 14 | KA Core | マルウェアの種類・解析・防御 | 検証済み | ウイルス・ワーム・トロイの木馬と目的の違い、隔離・証拠保全・復旧を分類。作成は代替評価に含めない |
| 15 | KA Core | 試験・検証・妥当性確認による保証 | 検証済み | 境界値・生成した安全なデータ・固定の期待結果、検証と妥当性確認の違いを選ぶ |
| 16 | KA Core | 静的・動的解析 | 検証済み | Clang静的解析の不要な初期値と、実行した３値の結果を比べ、どちらが何を観測するか説明 |
| 17 | KA Core | 安全なコンパイラとコード生成 | 検証済み | 最適化と意味の保存、境界や失敗の観測、他の部品との境界、翻訳検証や共通の規則を区別 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 代表的な弱点の原因と回避を説明 | ゲーム内の代替評価を検証済み | 個別の弱点の原因と修正、再試験の組を選ぶ |
| 2 | CS Core | 入力検証とサニタイズを適用 | ゲーム内の代替評価を検証済み | 正当な境界、範囲外、別の型の結果と保存の有無を判断 |
| 3 | CS Core | 言語選択とシステムの安全性を説明 | ゲーム内の代替評価を検証済み | 安全なRustの参照・境界検査と、Cの明示検査、残る業務上の条件を比較 |
| 4 | CS Core | 型安全言語への書換え | ゲーム内の代替評価を検証済み | 型安全な取り出し・失敗分岐・量の検査の構成を選び、CとRustの６例の結果を比べる |
| 5 | CS Core | 領域外書込みを評価・修正 | ゲーム内の代替評価を検証済み | 最初に７件を上限とし、検査付き演算と境界付きの書込みで正常・越境を判定する代替案を選ぶ |
| 6 | CS Core | 競合を評価し悪用を防ぐ | ゲーム内の代替評価を検証済み | 同じ空き表示を読んだ正当な二件について、一つの原子的更新と結果を照合 |
| 7 | CS Core | SQL インジェクションを評価・防止 | ゲーム内の代替評価を検証済み | SQLite のプリペアド文で、アポストロフィを含む通常名が一致し、他の行や件数が変わらない結果を照合 |
| 8 | CS Core | XSS を評価・防止 | ゲーム内の代替評価を検証済み | 通常の文字に記号が含まれても文書の構造を変えず、承認されたリンク先を示す構成を選択 |
| 9 | KA Core | マルウェアの種類を説明 | ゲーム内の代替評価を検証済み | 観測済みの報告から広がり方、見え方、行うことの特徴を対応づける |
| 10 | KA Core | 入力処理の誤りを検査するプログラムを構築 | ゲーム内の代替評価を検証済み | 入力の集合と正解を登録する模型を組み、受理８件・拒否11件と検査できる範囲を判断 |
| 11 | KA Core | 外部コードの利用上のリスクと適切な利用 | ゲーム内の代替評価を検証済み | 外部の部品に従う入力・権限・版の契約を分け、出所と依存を照合 |
| 12 | KA Core | 脆弱性修正の更新とライフサイクル | ゲーム内の代替評価を検証済み | 版の棚卸し、更新の優先、試験、展開確認、準備した復旧を選ぶ |
| 13 | KA Core | 不正な情報フローを防ぐシステムを構築 | ゲーム内の代替評価を検証済み | 公開する状態と時刻を選び、有限の観測から個人の支援の有無を確定できない構成を選ぶ |
| 14 | KA Core | 静的・動的ツールで欠陥を特定 | ゲーム内の代替評価を検証済み | 実行前の警告を読み、不要な代入の修正で実行結果を維持する試験を選ぶ |
| 15 | KA Core | マルウェアを評価・除去 | ゲーム内の代替評価を検証済み | 記録を確認して隔離し、正常と確認した状態へ復元する選択を行う |
| 16 | KA Core | ランサムウェアの予防策を実装 | ゲーム内の代替評価を検証済み | 更新・権限の分離と定期の復元点検を組み、確認済みの写しからの復旧を選ぶ |

82の固定結果は SQLite と照合済みで、パラメータ化は一般の入力検証・認可の代替ではない。578の算術は架空の８ビット模型である。各依頼の参照・検証は [既存調査](sec-coding.md)と [分析の台帳](coverage-fpl-analysis.md)を参照。

依頼971は [Cornell の情報フローと非干渉](https://www.cs.cornell.edu/courses/cs5430/2012sp/MCinfo01.iflow_lecture_1.html)を参考に、３方式で同じ公開入力に対する秘密の変更を比べる。`tests/noninterference-lab.test.js` は有限の全32比較・反例・保存と達成を検査。決定的で必ず終了する固定模型の数値出力のみで、時間・終了・他の出力や一般の非干渉は未評価。

依頼972は [Cornell の時間を含む情報フロー](https://www.cs.cornell.edu/andru/papers/now-info-flow/now-info-flow.pdf)を参考に、同じ公開値でも秘密によって模型の刻みが変わる方式と、一定の方式を比較する。`tests/timing-flow.test.js` は２方式・２観測・公開２値と秘密の順序付き全組を検査。雑音、並行実行、実測や実システムでの安全性は未評価。

依頼973は [Clarkson・Schneider の非干渉](https://www.cs.cornell.edu/fbs/publications/Hyperproperties.JCS.pdf)を参考に、秘密によって自己遷移を繰り返す門と両方終了する門で、終了後の値と終了の有無を比較する。`tests/termination-flow.test.js` は有限状態の手順・比較・保存を検査。自己遷移は模型の規則として与えられ、有限回の観察だけで一般の停止を判定しない。

依頼1013は C11 の配列・ポインター、Java の通常の配列・強い参照、安全な Rust の配列・借用について、範囲外、解放・所有者破棄、同期のない同時書込みを固定例で比較する。[Rust の借用](https://doc.rust-lang.org/stable/book/ch04-02-references-and-borrowing.html)、[Java の配列](https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html)、[C のメモリーモデル](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1479.htm) を参照。Rust の添字は実行時の値で通常の添字演算、２可変借用は両方を使用する設定。Java の参照は強い参照で native 操作を含まない。例は実コードの作成・書換えを評価せず、言語の全機能、FFI、任意の安全性を保証しない。`tests/language-safety.test.js` で９条件、回答と復元を検査する。

C の範囲外・寿命・データ競合の根拠は [C11 委員会草案 N1570](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) §6.2.4・6.5.6・5.1.2.4、Java の競合は [JLS §17](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html)。Rust 1.99.1 で借用後の drop が E0505、同時に使う可変借用が E0499 で拒否され、実行時に決めた範囲外添字がパニックすることを確認した。Java の実環境での実行は行っていない。

依頼985・986の前提と公的資料は [SEP-Security の対応記録](coverage-sep-security.md)を参照。985の経路遮断は固定模型で、実際のマルウェア分析や全ての拡散防止を示さない。986の報告は予防・対応の一部に触れるが、ランサムウェア作成や実際の復旧は扱わない。

依頼1075は [GitHub の依存グラフ](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph-data)と [OWASP の CI/CD セキュリティ](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html)を参考に、架空の４候補の直接・間接依存、注意情報、照合値と互換性試験を比較する。期待値は信頼できる経路から取得済みという仮定で、記号は実ハッシュではない。`tests/supply-review.test.js` は判断と記録を検査し、実パッケージの取得・解析・安全性を保証しない。

依頼1134は [Rust のスライス取得](https://doc.rust-lang.org/std/primitive.slice.html#method.get)と[回復可能な失敗](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html)を参考に、長さ３の棚でポインターによる無検査の読取り、安全な取得後の無条件の取出し、失敗の報告を比較する。`tests/safer-reader.test.js` は３方式×５番号、予想、９比較と保存を検査。Rust 1.99.1 で０〜２が各値、３・４が取得失敗となり、失敗の無条件取出しがパニックすることを別途確認した。C の範囲外を実行せず未定義動作として扱う。負の入力、他の脆弱性、実際のコードの書換えや一般の正しさは評価しない。

依頼1135は1134の読取り模型を使い、取得方法と失敗の扱いを組み立てて４つの注文列を段階的に試す。範囲外を０にすると報告の仕様を満たさず、無検査の範囲外の後は追跡を打ち切る。`tests/reader-migration.test.js` は６構成、正常時の値、失敗と後続処理、保存を検査する。手順変更後は試験結果を取り消す。実プログラムの書換え、負の番号、任意の入力や他の安全性は評価しない。

依頼1135には、０〜４の番号を最大４件まで並べる任意の試験を追加した。空列を含む781列×６構成について、処理された番号列と仕様の通過判定を独立した期待値と比較した。任意試験は完成条件に含まず、旧版の途中記録も復元できる。負の番号や５以上の番号、４件を超える列、実プログラムは評価しない。

依頼1136は [OWASP の XSS 対策](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)と [MDN の URL 解析](https://developer.mozilla.org/en-US/docs/Web/API/URL/URL)を参考に、HTML 属性向け文字処理のみの受付と、解析後に HTTPS と固定オリジンを照合する受付を比較する。相対、紛らわしい名前、スクリプト形式、改行入り、壊れた形式など８例×２方式を `tests/link-gate.test.js` で検査。リンクを作成・実行せず、リダイレクト、認可、同一オリジン内の危険な宛先、他の XSS 文脈や実アプリの安全性は評価しない。

依頼1137は [OWASP の未検証の転送](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)と [MDN の HTTP 転送](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections)を参考に、1136の URL 解析を再利用する。最初だけの照合と転送のたびの照合で、８種類の固定経路を操作。相対指定は直前の URL に対して解決し、外部への未確認の進行は実行せず可能性を示すところで停止する。`tests/redirect-route.test.js` は16条件、連続した相対指定、外部・循環・不正と保存を検査する。実際の HTTP、認可、同一オリジン内の危険な操作やネットワークの安全性は評価しない。

依頼1152は [CISA・MS-ISAC のランサムウェア対策ガイド](https://www.cisa.gov/sites/default/files/2023-01/CISA_MS-ISAC_Ransomware%20Guide_S508C.pdf)を参考に、感染済みＡからＢへの既知の１経路とＡから予備記録への直接アクセスを仮定する。更新・遮断はＢへの当該経路を止め、予備の切り離しはこの攻撃での書換えを防ぐ。復旧には整備済みの復元先と復元試験済みの予備を要する模型。`tests/ransomware-defense.test.js` は８構成と復旧条件・保存を検査する。実環境の侵入経路、情報持出し、バックアップの新しさ・感染有無、実際の安全性や復旧能力は評価しない。

依頼1153は495の２特徴・最近傍の模型を再利用し、架空の危険な道具の検知として６条件を比較する。確認済み手本では３件中２件一致し危険２件中１件を見逃す。誤って安全とされた手本を含む場合は３件中１件一致し危険２件を見逃し、危険と判定した件数が０のため適合率は定義しない。`tests/malware-classifier.test.js` は距離による判定、混同行列の集計、途中復元と達成を検査する。[NIST の敵対的機械学習](https://www.nist.gov/publications/adversarial-machine-learning-taxonomy-and-terminology-attacks-and-mitigations-0)を参考にする。架空の特徴と３検体であり、実ファイルや未知のマルウェアに対する性能・安全性は評価しない。

依頼1154は [NIST SP 800-115 の技術的セキュリティ試験](https://www.nist.gov/publications/technical-guide-information-security-testing-and-assessment)を参考に、許可された架空の複製で978の３ビット入力変化を再利用する。有効な０〜６の経路は保ち、不正な７の異常終了を再現した後に拒否へ変更し、０・６・７を再確認する。`tests/security-fuzz.test.js` は全８入力の修正前後、再現・修正の順序、復元と達成を検査する。実プログラム・ネットワークに接続せず、一般の欠陥や安全性は評価しない。

依頼1155は [CISA のインシデント対応手引き](https://www.cisa.gov/sites/default/files/2024-08/Federal_Government_Cybersecurity_Incident_and_Vulnerability_Response_Playbooks_508C.pdf)を参考に、Ａが感染し、Ｂの感染の有無が異なる２場面を操作する。検査、隔離、記録の保全、作り直し、予備の確認、復元と復元後確認は模型で必ず成功する。`tests/incident-recovery.test.js` は感染したＢの隔離漏れ、保全前の作り直し、早すぎる復元、２場面と保存を検査する。実際の感染・原因調査、マルウェア除去、法的な証拠取扱いと実システムの安全性は評価しない。

依頼1156は [Cornell の情報フローと制御依存](https://www.cs.cornell.edu/andru/papers/hosc01.pdf)を参考に、直接の秘密表示、秘密による２分岐、両枝が同じ定数の分岐、公開値のみの４手順に対し、門なし・値の印だけ・分岐条件も考慮する門を比較する。`tests/ifc-workshop.test.js` は２種類の公開値と秘密について全組合せを検査し、直接・暗黙の流れと保守的な拒否を区別する。停止、表示値と拒否だけの決定的模型であり、実装、実行時間や一般の非干渉を保証しない。

操作、検証、評価の範囲は[工房の三つの指摘を、どの境界の修理か見分けよう](workshop-classify-three-code-review-findings-by-their-defensive-fix-audit.md)を参照。

操作、検証、評価の範囲は[波止場の名前を検索の命令と分けて扱おう](workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed-audit.md)を参照。

操作、検証、評価の範囲は[旅人が書いた知らせを、書いた文字のまま掲示しよう](workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead-audit.md)を参照。

操作、検証、評価の範囲は[予約の数を確かめ、案内に使う文字は目的に合わせて整えよう](workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field-audit.md)を参照。

操作、検証、評価の範囲は[同じ棚を調べる道具を、安全な Rust の部品に組み直そう](workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations-audit.md)を参照。

操作、検証、評価の範囲は[伝票の大きさを先に確かめ、記入欄の外に書かないようにしよう](workshop-check-the-size-of-a-bounded-receipt-before-reserving-space-audit.md)を参照。

操作、検証、評価の範囲は[最後の一席を二つの窓口から同時に申し込んでも、一件だけ受け付けよう](workshop-confirm-the-last-ferry-seat-with-one-atomic-decision-audit.md)を参照。

操作、検証、評価の範囲は[非公開の事情を変えても、掲示から旅人の事情が分からないようにしよう](workshop-compare-what-the-public-can-observe-when-private-status-changes-audit.md)を参照。

操作、検証、評価の範囲は[確認の範囲を決め、港の修理前後の記録を照合しよう](workshop-review-authorized-assessment-records-and-retest-the-fixed-guard-audit.md)を参照。

操作、検証、評価の範囲は[見張りの知らせを比べ、係が見直せる警報のしきい値を決めよう](workshop-review-malware-alert-thresholds-using-synthetic-labeled-records-audit.md)を参照。

操作、検証、評価の範囲は[帳面が読めなくなっても、別に守った写しから港の受付を戻そう](workshop-restore-a-harbor-service-from-separately-protected-clean-copies-audit.md)を参照。

操作、検証、評価の範囲は[取り替える部品の来歴を確かめ、港で使う版を調べよう](workshop-update-a-verified-ferry-component-and-check-all-installed-versions-audit.md)を参照。

操作、検証、評価の範囲は[点検報告から異常の種類を見分け、影響を受けた掲示を戻そう](workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk-audit.md)を参照。

操作、検証、評価の範囲は[受付の入力を、境目と値の種類から選んで調べよう](workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee-audit.md)を参照。

操作、検証、評価の範囲は[実行前の指摘と、動かして確かめた結果を区別しよう](workshop-compare-a-clang-static-finding-and-three-dynamic-observations-audit.md)を参照。

操作、検証、評価の範囲は[棚を調べる道具が、速くなっても同じ範囲で働くか確かめよう](workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract-audit.md)を参照。
