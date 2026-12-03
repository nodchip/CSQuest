# 受付を引き継ぐ人へ、席の数え方を残そう

CS2023 の SE-Construction を扱う。

## 検証の根拠

二通りの書式を表示し、頼まれた席の数から受付後の残席を計算する。掲示の版と受付の決まりを変え、掲示との一致と仕様への適合を独立に比べる。参照例の pydoc 出力では takes_seats(available: int, requested: int = 1) -> int と、受付できないときは残席を変えない説明を確認した。ゲームでは Python を起動せず、自由なコード作成や、任意のプロジェクトでの規約策定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python: pydoc](https://docs.python.org/3/library/pydoc.html)
- [Python: PEP 8](https://peps.python.org/pep-0008/)
