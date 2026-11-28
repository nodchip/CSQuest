# 急な合図をすぐ記録し、時間のかかる仕事は後で行おう

CS2023 の SPD-Embedded を扱う。工房は合図にすぐ印を付け、長い記録は落ち着いてから作りました。

## 検証の根拠

- 急ぐ処理と後の仕事。割込みハンドラー／必要な時刻や回数を、対象に合う共有の方法で記録する、主な仕事／後で記録を安全に読んで集計や画面の更新をする、気をつける条件／合図を取りこぼさない方法と、同時に読む・書く時の約束。
- 割込みを扱うきっかけ。機器からの合図／実行中の命令の外から、一定の条件で処理を呼ぶ、システムへの要求や例外／実行した命令に伴い、決めた処理へ移る場合がある、処理の終了／保存した状態と復帰方法は対象の設計に従う。後で進める処理も区別する。

固定の割込みと復帰を考える代替体験です。実際の割込みの実行順、ハンドラーの最悪時間、実機への配線を評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino attachInterrupt reference](https://docs.arduino.cc/language-reference/en/functions/external-interrupts/attachInterrupt/)
