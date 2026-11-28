# 通り道を守りながら、準備の順を選べました

CS2023 の AI-Planning を扱う。実行順と必要な前後関係を区別し、因果リンクを守る順序を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 灯りを飾る準備の順序 | 固定例と描画の代替 | 制約はR<H、P<H、H<S。布を置くTは通路が通れるというPの効果を壊すので、リンクを守るにはT<PまたはH<Tを追加。 |

固定の足し引きと順序の選択による代替。任意の半順序計画の自由な描画、脅威の網羅や実言語での実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Planning 対応表](coverage-ai-planning.md)
