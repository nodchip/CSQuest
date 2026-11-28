# 混じった音の記録から、もとの高さを分けて調べよう

CS2023 の SPD-Interactive を扱う。工房は200Hzと500Hzの音を区別し、次に高い音を測る条件も決めました。

## 検証の根拠

- 短い記録を解析。０／１。平均のずれ、２／２。毎秒200回の成分、５／１。毎秒500回の成分。
- 速さと記録の長さ。毎秒1600点／半分は800Hz。これ以上は低い周波数に見える場合がある、時間を延ばす／毎秒の点数が同じなら成分の刻みが細かくなる、900Hzを観測／毎秒1800点より多い適切な速さと、高い成分の混入を抑える方法を考える。

理想的な合成信号を使います。現物の楽器・無線、雑音、窓関数の選択や任意の信号処理コードは評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
