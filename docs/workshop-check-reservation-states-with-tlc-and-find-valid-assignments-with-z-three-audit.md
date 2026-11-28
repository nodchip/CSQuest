# 予約のすべての状態を調べる検査と、条件に合う割当を探す道具を使おう

CS2023 の SE-Formal を扱う。工房は規則と、道具で確かめた範囲を記録しました。

## 検証の根拠

- 初め／残り２、予約０、可能な変化／空きありで予約、予約がある時に取消、検査結果／到達できる３状態で、合計２と両方の範囲を保った。
- 東と西から０か１、合計１／(東0, 西1) と (東1, 西0)、さらに東も西も１と定める／両条件を満たす割当なし、比較／決めた値の範囲の問題。時間の順番はこの問題では与えない。
- TLC2 Version 2026.11.28.004411 (rev: 40a7882)。予約の照合：5 states generated, 3 distinct states found, 0 states left on queue.。Z3 4.15.4 で東・西の整数を各0〜1、合計1とし、２解 (0,1),(1,0) を列挙。両方1を加えると unsat。

実行した二つの有限例です。自由なモデル・数式・コードの記述、実装全体の保証、任意の制約や分析は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
- [Microsoft Research: Z3](https://www.microsoft.com/en-us/research/project/z3-3/)
