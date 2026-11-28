# 札が指すものを保って計算できました

CS2023 の AL-Models を扱う。どの束縛に属するかを確認し、自由変数を保持して式を簡約した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 捕捉を避ける代入 | 固定例 | (λx.λy.x)y を λz.y に簡約する。変数の影隠しの例、二箇所の代入、二つの引数を順に適用する例を比較する。 |

固定の式の途中操作を選ぶ代替。任意の式の簡約、正規化の証明、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Models 対応表](coverage-al-models.md)
- [既存のラムダ計算の操作](endgame-lambda-journey-audit.md)
