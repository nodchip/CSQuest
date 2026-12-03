# 別々の作業場へ結果を届ける

印を送り、読み取る。筒が空の間に待つか戻るかと、書き口を全部閉じたあとの読み終わりを、実際に状態を変えて区別する。

[ブラウザーの再確認](../scripts/forge-process-communication.playwright.js)では幅213・390・1200・1280pxで書き口がまだ開く間の待機と、全部閉じてから筒に残る印の読み取りを比べる。途中の保存から再開し、結末と専用の絵を確認する。

星鉄の鍛冶街の依頼 `forge-process-communication` は「中断した仕事を続きから動かす」の達成後に「計算道具を動かす」から受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| OS-Process KA Core トピック 5（印字210頁） | 子から親へバイトを流すパイプ、共有メモリ、シグナル、起動時の環境を選ぶ。開いた書き口がある空のパイプと、全書き口を閉じて読み切る EOF を区別する。共有メモリでは書込み途中の値を見分ける。標準シグナルが合図をまとめる場合と、起動済みの子が設定のコピーを保持する例も確認する。 |
| OS-Process KA Core 学習成果 5（印字210頁） | 指定の処理を動かす道具で、初期設定には環境、実行してから出る結果にはパイプを選ぶ。起動したときの値で計算し、親が結果と EOF を確かめる。 |
| PDC-Communication CS Core 学習成果 1（印字222頁） | 伝言の受取り、共有変数の読取り、分散したキーの読取りで、A から B へ１を伝える結果を比べる。伝言を取り出した後、変数を繰り返し読んだ後、分館に更新が届く前後の値を比較する。 |

通信手段の選択と組合せを、プログラムへの適用や説明の代替評価とする。任意のプログラムや通信の実装、実際の性能、自由な説明は評価外。共有メモリは一度の書込みを完了イベントで知らせる。分散した台帳は非同期に複製し、分館で読める値が更新の到着前後で変わる。POSIX の標準シグナルの例は、同じ種類が保留中に重なる場合を扱う。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字210・222頁、[Linux のパイプ](https://man7.org/linux/man-pages/man7/pipe.7.html)、[シグナル](https://man7.org/linux/man-pages/man7/signal.7.html)、[環境変数](https://man7.org/linux/man-pages/man7/environ.7.html)、[Python の共有メモリ](https://docs.python.org/3/library/multiprocessing.shared_memory.html)、[Redis の非同期複製](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/)。
- `python -X utf8 scripts/check-forge-process-communication.py` は Windows で実パイプの EAGAIN と EOF、書込み途中と完了後の共有メモリ、別環境で起動した２つの子の出力を確認した。`tests/forge-process-communication.test.js` は全場面、POSIX の標準シグナルの模型、伝言・変数・分散のキーの違いを検査した。実際の標準シグナルの照合は POSIX のシグナル API を利用できる環境が対象。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。起動時の設定を結果の返送に使う選択と、書込みを終える前に合図する選択を差し戻し、全８段階を進めた。キーボードでの試行、選択の途中保存、達成ダイアログと結末絵、達成後の再開と鍛冶街への帰還を検査した。 `scripts/forge-process-communication.playwright.js`
