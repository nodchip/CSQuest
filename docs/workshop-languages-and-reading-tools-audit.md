# 使う言葉を選び、手順を読める形にする

CS2023 の FPL-SEP を扱う。英語中心の環境で使う言語の層を調べ、翻訳できる資源と構文を区別し、操作名とキー操作を実際に確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 英語中心の環境 | 日本語の名前を使う例と、ifを使う構文、翻訳した資料を区別 | Pythonで日本語の識別名を実行し、予約語の判定も照合 |
| 支援技術 | 配達の手順を開く名前とボタンの役割、キーによる移動 | ローカルのEdgeで名前、役割による操作、選択の保存と再開を確認 |
| 検査の範囲 | 説明の言語、押した時の状態や修正方法を選ぶ | 固定の例。利用者の試験は別に必要 |

固定の例とブラウザーの名前・役割の検査を扱う。すべての利用者に対する使いやすさ、実際の支援技術との全組合せ、自由な言語設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python PEP 3131](https://peps.python.org/pep-3131/)
- [Pythonの日本語ドキュメント](https://docs.python.org/ja/3/)
- [WAI-ARIA Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/)
