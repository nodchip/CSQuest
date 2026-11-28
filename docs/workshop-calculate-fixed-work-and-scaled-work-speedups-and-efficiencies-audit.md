# 人数を増やすとどこまで速くなるか、仕事の増やし方を分けて考えよう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- Amdahl／固定の仕事。1人での時間の0.2は分担できない／1÷(0.2＋0.8÷4)＝2.5、Gustafson／増やした仕事。4人で測った時間の0.2は逐次／4−(4−1)×0.2＝3.4、前提／均等配分、通信や待ちの追加がない模型／分母の基準の仕事量を区別。
- 強スケーリング／全員の仕事は同じ。100秒から40秒なら2.5倍、弱スケーリング／一人分は同じで全体は４倍。100秒から125秒なら時間比は0.80、記録／仕事量、人数、時間、通信・待ちの条件。
- CS2023 の 12c-iii は原典の表記が Soft and weak scaling。関連する成果24と PDC-Evaluation の用語に沿って、通常の強・弱スケーリングを比較する。

理想化した式と仮の測定です。実際の計算機の通信・待ち・実測、原典の誤植の意図、自由な式の導出は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell: Performance and scaling](https://www.cs.cornell.edu/~bindel/nmds/00-Background/02-Performance.html)
