# 中断した仕事を続きから動かす

星鉄の鍛冶街の依頼 `forge-task-contexts` は「炉を使う仕事の順番を組み立てる」の達成後に「計算道具を動かす」から受けられる。

| CS2023 原典（印字210頁） | 体験と判定 |
| --- | --- |
| OS-Process KA Core トピック 1、学習成果 1・3 | ３件の仕事について実行中・実行待ち・装置待ち・完了を区別する。入出力待ちと時間切れで行き先が変わり、通知後は実行待ちの末尾へ戻る。別プロセスの同じ仮想頁と、明示共有で同じ物理枠を使う場合を比べる。 |
| OS-Process KA Core トピック 4、学習成果 2 | 時計の割込みで制御を回収し、実行位置とレジスタを保存して他の仕事を選ぶ。先の仕事を再開したときにその仕事の値から続けられることを確認する。 |
| OS-Scheduling KA Core 学習成果 3 | 受付の可否、実行待ちからの選択、退避と復帰、装置の要求順を長期・短期・中期・入出力の四つの判断に割り当てる。 |
| OS-Scheduling KA Core 学習成果 5 | 同じ記録を別々の実行位置から使う場合にはスレッドを選ぶ。失敗した担当の終了後も窓口を続け、必要な値を保持したい場合には別プロセスとメッセージを選ぶ。 |

与えられた状態、割込み、用途から選ぶ代替評価。実際の OS のデータ構造の実装、プログラムを書く能力、任意の状況の自由な説明は評価外。炉は一つ、実行待ちは先着順とした。保存対象は命令位置とレジスタの値で、実際の OS は他の状態も扱う。プロセス終了の比較は、独立したプロセスを連動して終了させる設定がない場合を扱う。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字210頁、[OSTEP のプロセス](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf)、[制限付き直接実行](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf)、[スレッド](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf)、[Python のスレッド](https://docs.python.org/3/library/threading.html) と[プロセス間通信](https://docs.python.org/3/library/multiprocessing.html)。
- `tests/forge-task-contexts.test.js` は３件が常に一つの状態に属すること、割込み時の保存値、変換先、選択肢と達成を検査する。`python -X utf8 scripts/check-forge-task-contexts.py` は、同じプロセスのスレッドで記録が１になり、別プロセスでは親の記録が０のまま、子の終了後も受け取った値１が使えることを確認した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。材料待ちを実行中のままにする選択と、値を渡さない選択を差し戻し、全８段階を進めた。キーボードでの試行、選択の途中保存、達成ダイアログと結末絵、達成後の再開と鍛冶街への帰還を検査した。 `scripts/forge-task-contexts.playwright.js`
