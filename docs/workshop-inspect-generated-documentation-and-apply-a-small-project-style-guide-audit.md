# 規約をそろえ、作った文書が道具の実際の約束を表すか確かめよう

CS2023 の SE-Construction を扱う。工房は作った道具の条件と、確認した結果をそろえました。

## 検証の根拠

- 関数の名前／小文字と単語の間のアンダースコア／何を返すか意味が伝わる、字下げ／一段に４空白／構文上の区切りとは別に、チームで読みやすくする、使い方の文／入口の条件と結果をdocstringに置く／変更したら引数・戻り値と例外の意味に合うか読む。
- 署名／takes_seats(available: int, requested: int = 1) -> int、説明／残席を返し、受付できないときは残席を変えない、確認／生成できたことで仕様を満たすとは判断せず、入力と結果を照合。
- Python 3.15.2 の pydoc.render_doc 実出力から takes_seats(available: int, requested: int = 1) -> int を確認。空行と説明では正の数を使う条件と、受付できない場合は残席を変えないことが出力された。

固定のPythonの関数例です。任意の規約の策定、自由なコード作成、全てのpydocの形式や文書の分かりやすさは評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python: pydoc](https://docs.python.org/3/library/pydoc.html)
- [Python: PEP 8](https://peps.python.org/pep-0008/)
