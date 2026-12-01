# 急な合図をすぐ記録し、時間のかかる仕事は後で行おう

CS2023 の SPD-Embedded を扱う。工房は合図にすぐ印を付け、長い記録は落ち着いてから作りました。

## 検証の根拠

- 時刻0・1・3の鐘を同じ条件で試す。応答中の合図を保留できない模型では、報告をその場で書くと一回逃す。時刻だけを控えると三回とも記録でき、報告を後へ回せる。
- 外からの鐘、手伝いを頼む印、読めない文字を切り替える。作業中の行を控えたかで再開先が変わり、この模型では呼び出しを済ませた場合だけ次の行へ進む。

固定の割込みと復帰を考える代替体験です。実際の割込みの実行順、ハンドラーの最悪時間、実機への配線を評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino attachInterrupt reference](https://docs.arduino.cc/language-reference/en/functions/external-interrupts/attachInterrupt/)
