# OS-Process：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.210。[既存の調査](os-process.md)、依頼の実装と個別テストを照合した。状態は[追跡方法](coverage-status.md)に従う。トピックと例示学習成果はいずれも KA Core。ゲーム内の模型は実 OS の操作や実プログラムを書く能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---| --- |---|---|---|
| 1 | KA Core | プロセス・スレッド、仮想化、保護、状態、メモリ分離 | 検証済み | `forge-task-contexts` で実行位置を分けるスレッドとプロセス、記録の共有、番地の保護と状態を、３件の交代と頁の対応で確かめる。 |
| 2 | KA Core | メモリの構成・区分 | 検証済み | `forge-memory-layout` でコード、値を持つ静的データ、ゼロで始まる静的データと、呼出しのスタック、動的なヒープを用途と寿命で使い分ける。 |
| 3 | KA Core | 実行ファイルの作成と読込み、共有ライブラリ、動的リンク | 検証済み | `forge-link-and-load` でオブジェクトの定義と相対呼出しを結び、領域と開始位置を用意する。共有ライブラリの欠落と名前の欠落、起動時と呼出し時の結び付けを区別する。 |
| 4 | KA Core | ディスパッチとコンテキスト切替え | 検証済み | `forge-task-contexts` で割込み後に命令位置とレジスタを保存し、別の仕事を選んで、以前の位置から処理を再開する。 |
| 5 | KA Core | 共有メモリ、メッセージ、シグナル、環境変数などのプロセス間通信 | 検証済み | `forge-process-communication` で同じ端末のパイプと共有メモリ、標準シグナル、起動時の環境変数を使い分け、終端と書込み完了を確かめる。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---| --- |---|---|---|
| 1 | KA Core | 並行性を用いるプロセス・スレッドと制御の仮想化 | ゲーム内の代替評価を検証済み | `forge-task-contexts` で一つの炉を交代で使い、作業が各自の命令位置から進む様子とスレッドの共有を確かめる。自由な説明は評価外。 |
| 2 | KA Core | 並行性と仮想化を支える割込み・ディスパッチ・切替えの理由 | ゲーム内の代替評価を検証済み | `forge-task-contexts` でタイマーと装置の通知を受けて待ち列を変え、選んだ仕事の状態を保存・復元する。任意の処理機構の設計は評価外。 |
| 3 | KA Core | タスクの状態と多数のタスクを管理するデータ構造 | ゲーム内の代替評価を検証済み | `forge-task-contexts` で実行可能、実行中、装置待ち、完了を区別し、実行待ちの列と装置待ちの列を使う。任意のデータ構造の設計は評価外。 |
| 4 | KA Core | タスクのメモリ割当てと長所・短所 | ゲーム内の代替評価を検証済み | `forge-memory-layout` で空き一覧、頁、バディ方式について、連続性、内外の断片化、解放を比べて用途に合う割当てを選ぶ。自由な設計は評価外。 |
| 5 | KA Core | 目的に応じた IPC を選びプログラムに適用 | ゲーム内の代替評価を検証済み | `forge-process-communication` で子への初期設定と計算結果の受取りに合う環境変数とパイプを選び、結果と EOF を確かめる。自由なコードの記述は評価外。 |

依頼385〜392等の前提・出典と限界は [プロセスの記録](os-process.md) を参照。`tests/process-pages.test.js`、`tests/process-fork.test.js`、`tests/pipe.test.js`、`tests/ipc-choice-lab.test.js`、`tests/context-switch.test.js` 等は固定模型と復元を検査する。関連する依頼の存在や有限のテストは知識単位全体の習得を証明しない。

依頼 `forge-task-contexts` の操作、検証、評価の限界は[中断した仕事を続きから動かす](forge-task-contexts-audit.md)を参照。

依頼 `forge-memory-layout` の操作、検証、評価の限界は[仕事のために記憶の箱を割り振る](forge-memory-layout-audit.md)を参照。

依頼 `forge-link-and-load` の操作、検証、評価の範囲は[別々の巻物をつないで灯りをともす](forge-link-and-load-audit.md)を参照。

依頼 `forge-process-communication` の操作、検証、評価の範囲は[別々の作業場へ結果を届ける](forge-process-communication-audit.md)を参照。
