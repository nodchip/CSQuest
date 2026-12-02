# 鐘と予約の札を二枚の板へ届けよう

CS2023 の FPL-Event-Driven を扱う。

## 検証の根拠

書き方が違う鐘と予約の札を既存のアダプタで変換し、実際の EventTarget に届ける。通知の発生源、配布した役、対象の板、増分を表示する。並べる順で処理順が変わり、対象外の板への札は除かれる。実際の複数端末間の配信や並行した到着は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM CustomEvent](https://dom.spec.whatwg.org/#interface-customevent)
- [WHATWG DOM EventTarget](https://dom.spec.whatwg.org/#interface-eventtarget)
