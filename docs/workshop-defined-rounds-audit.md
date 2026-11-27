# 見回りを始める条件と、終える条件を決める

CS2023 の FPL-Pragmatics を扱う。見回る条件の確認と、次の札へ進む指示を選ぼう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 条件 | 必要回数0で作業前0回と作業後1回を比較 | JavaScript while と do while |
| 制御移動 | 今回を飛ばす場合と全体を終える場合 | JavaScript for、continue、break |
| 回数指定 | 初期化、条件、作業、更新の定義 | 固定の手順で検査 |

固定の回数と札の状態。任意の制御構成や停止性、自由な実装は直接評価しない。原典6は同じ記述なので3bに対応づける。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript iterations](https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-iteration-statements)
