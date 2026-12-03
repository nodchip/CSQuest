# 受け付け台を途中で止めて、二つの数を見よう

CS2023 の SE-Tools を扱う。

## 検証の根拠

空き3枚、希望2枚と5枚で途中と結果を比べ、空きと同数の場合も確認する。Node.js v26.13.1のInspectorで元の同一プロセス検証を実施し、available=3、requested=5、enough=falseを確認済み。ゲーム中の模型は外部のデバッガーや編集支援に接続しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js: Inspector](https://nodejs.org/api/inspector.html)
