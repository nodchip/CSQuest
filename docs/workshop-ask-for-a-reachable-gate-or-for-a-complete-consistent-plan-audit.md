# 道の問いに答える規則と、条件を満たす選択の組を使えました

CS2023 の AI-LRR を扱う。問いの変数に入る答えと、規則全体を満たす選択の組を別々に調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 問いへの置換と閉鎖条件の安定モデル | 固定の例 | 道a→b→cとa→dでは a から b・d・c に届く。東と西について相手が選ばれない場合に自分を選ぶ二規則の安定モデルは一方ずつ。閉じた東を認めない制約を追加すると西だけが残る。 ASP部分は clingo 5.8.3 で全モデルを列挙して確認した。Prolog部分は再帰する道の事実を有限例としてたどる。 |

固定の節と例の選択。任意の Prolog の探索順と停止、ASP の安定モデルの一般の計算、実際のコードの記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-LRR 対応表](coverage-ai-lrr.md)
- [Potassco の clingo 資料](https://potassco.org/clingo/)
