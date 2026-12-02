# 棚の品を渡し、帳面の数を確かめよう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

既存の検査関数で、過剰な注文、加算の誤り、負の結果、正しい更新を実行する。別の記帳経路にも検査を付けて比較する。固定の逐次更新の例であり、任意の契約や並行更新は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clojure fn の事前・事後条件](https://clojure.org/reference/special_forms#fn)
