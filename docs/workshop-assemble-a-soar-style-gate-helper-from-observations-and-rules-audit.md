# 観測に合う操作を選ぶ人形を、Soarの部品で組めました

CS2023 の AI-Agents を扱う。確立した認知構造の部品を組み、入力によって異なる操作の根拠を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Soarの提案、決定、適用 | 固定例と構築の代替 | 閉じて鍵ありなら解錠後に配達、開いていれば直接配達、不明なら観測を求める。複数の操作が選べない場合に補助状態で扱う仕組みは別の場面にする。 Soar 9.6.5 で、三つの模擬入力の作業記憶を設定し、提案と適用による出力が解錠、配達、確認になることを実行して照合した。 |

Soarの限られた仕組みを固定選択で構成する代替。実言語での独力の構築、すべてのメモリーや学習の動作、人への一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Agents 対応表](coverage-ai-agents.md)
- [Soar の公式チュートリアル](https://soar.eecs.umich.edu/tutorials/soar_tutorial/01/)
- [Soar の構造](https://soar.eecs.umich.edu/soar_manual/02_TheSoarArchitecture/)
