# OS-Advanced-Files：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.212–213。[追跡方法](coverage-status.md)に従う。固定模型は実際のファイルシステムの操作や設計能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 分割、マウント、仮想ファイルシステム | 検証済み | 物理範囲、ファイルシステム、名前空間へのマウントを分け、共通のVFSの処理と個別実装への依頼を比べる。 |
| 2 | KA Core | 深い実装技術 | 検証済み | 名前の索引、エクステント、書込み時の複製で過去の版を保持する仕組み、別のファイルへの整合性あるバックアップを比較する。 |
| 3 | KA Core | メモリマップトファイル | 検証済み | 実APIで範囲と開始位置、共有の更新と読戻しを確認し、私的な複製との役割の違いを扱う。 |
| 4 | KA Core | 特殊目的ファイルシステム | 検証済み | procfs、sysfs、tmpfs、永続的なファイルシステムを、何が見え、いつまで残り、何を管理するかで比べる。 |
| 5 | KA Core | 名前、検索、アクセス、バックアップ | 検証済み | 名前の変更と索引、内容へのアクセス、保存時点のファイルと現在の記録、別の装置へ保管する理由をつなげる。 |
| 6a | KA Core | ジャーナリング | 検証済み | ジャーナリングの確定と再適用、ログ構造の追記・チェックポイント・回収、保存順と復旧時に確認する範囲を比較する。 |
| 6b | KA Core | ログ構造ファイルシステム | 検証済み | 本文・配置をログへ追記し、チェックポイントが示す版と回収できる範囲を比較する。 |
| 1 | Non-core | 分散ファイルシステム | 検証済み | 遠隔の共有、手元のキャッシュ、更新の可視性、再接続後の確認と権限を比較する。 |
| 2 | Non-core | 暗号化ファイルシステム | 検証済み | 装置・ファイルシステム・アプリでの暗号化、名前とメタデータ、鍵、開いた後のアクセス制御、別の写しを比べる。 |
| 3 | Non-core | 耐障害性 | 検証済み | ジャーナル、ミラー、チェックサム、バックアップで異なる障害を扱い、戻せる時点と再開時間を確認する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | ハードウェアの発展による設計・管理上の優先事項の変化 | ゲーム内の代替評価を検証済み | 装置の種類による移動費用、読み方と配置、フラッシュで消去と書換えが管理に影響することを説明する選択肢を選ぶ。 |
| 2 | KA Core | ファイル抽象と装置・インターフェースを対応づける | ゲーム内の代替評価を検証済み | 普通のファイル、パイプ、特殊な文字装置が共通の開いた参照と操作を使う場合の意味を実験で比べる。 |
| 3 | KA Core | マウントの種類を識別・分類 | ゲーム内の代替評価を検証済み | ローカル、NFS等の遠隔、バインド、tmpfsを接続元と目的で分類し、使う・外す条件を判断する。 |
| 4 | KA Core | 要件とそれを満たすファイルシステム機能を説明 | ゲーム内の代替評価を検証済み | 使う範囲、保存期間、OSの状態の調査、別の保存先での回復を要件として、対応づけ、一時領域、永続化の機能を選ぶ。 |
| 5 | KA Core | ジャーナリングとログ構造の耐障害性を説明 | ゲーム内の代替評価を検証済み | 保存の中断時点ごとの古い・新しい・途中の状態を照合し、管理情報と本文を守る範囲や前提を選ぶ。 |
| 6 | Non-core | 分散ファイルシステムの目的と複雑さ | ゲーム内の代替評価を検証済み | 同じ記録を共用しながら、更新順、キャッシュ、接続、権限を条件に応じて扱う。 |
| 7 | Non-core | 分散ファイルシステムのプロトコル例 | ゲーム内の代替評価を検証済み | NFSv4.1のopen・close・委任、SMBのリースを比較し、それぞれキャッシュの使用条件を調べる。 |
| 8 | Non-core | ファイルシステムの耐障害性を高める仕組み | ゲーム内の代替評価を検証済み | 装置故障、内容の変化、誤操作に備える方法と、別の場所の写し、内容と検査値の復元の確認を選ぶ。 |

依頼738は [Sprite LFS の論文](https://web.stanford.edu/~ouster/cgi-bin/papers/lfs.pdf) のチェックポイントによる復旧を参考に、本文・対応表・復旧点を順に永続化する簡略模型。各書込みの完了と復旧点の原子的な切替を仮定し、復旧点以降のログ走査や実ファイルシステム全般は扱わない。

依頼739は [Linux nfs(5)](https://man7.org/linux/man-pages/man5/nfs.5.html) の close-to-open を参考に、書き手が閉じて更新を送り、読み手が開き直して確認する固定模型。開いたままの読み手は古い写しを使うと仮定し、実装全般や同期された同時アクセスは表現しない。

依頼743では [OSTEP のジャーナリング](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf) を参考に、権限・名前解決・空き棚の選択と、確定前後の中断および復旧を組み合わせる。本文が先に永続化され、管理情報の記録・確定・書込みが順序どおり完了すると仮定する。一般のファイルシステムや同時更新・装置故障は未評価。

依頼744は [Linux fscrypt の脅威モデル](https://docs.kernel.org/filesystems/fscrypt.html) を参考に、鍵のない装置の一時点の記録、鍵を入れた後のアクセス権、非名前メタデータ、別に作った平文の写しを比較する概念模型。暗号処理を行わず、鍵を外す際には参照と平文キャッシュを消せたと仮定する。改ざん、複数時点の観察や鍵管理の安全性は未評価。`tests/encrypted-files.test.js` で状態と観察の組合せを検査する。

依頼745は [Linux tmpfs](https://docs.kernel.org/filesystems/tmpfs.html) と [proc(5)](https://man7.org/linux/man-pages/man5/proc.5.html) を参考に、プロセスの終了後、一時ファイルシステムの切離し後、保存に成功した記録の再起動後を比較する固定模型。終了状態の回収、新しい tmpfs の接続、保存成功を仮定し、実 API や障害は扱わない。`tests/special-filesystems.test.js` で状態と操作を検査する。

関連検査は `tests/files.test.js`、`tests/snapshot-blocks.test.js`、`tests/mount-overlay.test.js`、`tests/mapped-file.test.js`、`tests/fs-journal.test.js`、`tests/log-structured.test.js`、`tests/log-checkpoint.test.js`、`tests/distributed-file.test.js`。各模型の範囲に限る。

依頼976は [OSTEP のファイル配置と局所性](https://pages.cs.wisc.edu/~remzi/Classes/537/Fall2021/Book/file-ffs.pdf)を参考に、４枚の巻物の連続・分散配置を、距離に費用を置く円盤と移動費用０の水晶で比較する。`tests/file-layout-device.test.js` は４条件の距離・費用・途中記録を検査。回転待ち、キャッシュ、並列性、実機の速度やフラッシュの書換え・摩耗は評価しない。

依頼977は [Linux mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html) と [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html) を参考に、仮の４バイト頁の開始位置、共有と私的な写し、書戻しを比較する。私的書込みで１頁をコピーし、共有の書戻しは同期要求の成功まで起きないと仮定する。実際には同期前の書戻しもあり得る。競合、外部からのファイル変更、部分頁、実 API や障害は扱わない。`tests/mmap-page-lab.test.js` で４条件と状態・保存を検査する。

操作、検証、評価の範囲は[違う場所の書庫に、一つの入口から通う](workshop-open-different-shelves-through-one-place-audit.md)を参照。

操作、検証、評価の範囲は[新しい記録と、以前の台帳を取り戻せる写しを残す](workshop-save-an-older-version-in-a-separate-place-audit.md)を参照。

操作、検証、評価の範囲は[読む場所と残したい時間に合わせ、台帳の見え方を選ぶ](workshop-use-the-right-view-of-a-file-audit.md)を参照。

操作、検証、評価の範囲は[書きかけの記録から、最後に確定した台帳へ戻す](workshop-recover-the-last-committed-ledger-audit.md)を参照。

操作、検証、評価の範囲は[谷の向こうの工房から、新しい台帳を読む](workshop-read-the-new-ledger-from-across-the-valley-audit.md)を参照。

操作、検証、評価の範囲は[鍵を使って、工房の台帳と別に置いた写しを守る](workshop-keep-the-spare-ledger-encrypted-audit.md)を参照。

操作、検証、評価の範囲は[確かめた写しから書庫を戻し、また仕事を始める](workshop-restore-the-archive-from-a-checked-copy-audit.md)を参照。
