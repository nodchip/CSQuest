# 通れる道を一つ選び、確かめてから探索を終える

CS2023 の FPL-Logic を扱う。記録から複数の経路を探索し、出発の候補を選んだ直後と、必要な印を認めた後にカットを置いた場合を SWI-Prolog で比較する。閉世界と開世界で失敗の意味を分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| カットなしとカット二種 | 森、門の二解、森だけ、解なしを比較し、その範囲で候補を調べる | SWI-Prolog 10.1.21 の findall と固定模型 |
| 印を調べる順 | 道を選ぶ、印を確認する、カットの順で最初の正しい候補。カットを先に置くと橋で失敗 | SWI-Prolog の二つの節を実行 |
| 閉世界と開世界 | 丘の signed と closed はどちらも導けない。橋は closed を導ける | SWI-Prolog で否定による失敗と根拠の事実を確認。開世界の判断は固定表 |

固定 DB の失敗と証拠を比較し、閉世界の例と開世界の例を選んで検証する。Prolog の自由な節記述、全ての ! の作用範囲や開世界の推論器の操作は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Control Predicates](https://www.swi-prolog.org/pldoc/man?section=control)
- [W3C OWL 2 Primer](https://www.w3.org/TR/owl2-primer/)
