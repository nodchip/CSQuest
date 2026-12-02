# 東と西の時刻を一組の案内札で読もう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 同じカスタム要素を東・西に置く。標準ボタンから各受付を読み、東の09:10と西の前回08:50を表示する。二つの控えは独立する。
- 返事の必須項目を改名した場合と、必須項目を維持して任意項目を追加した場合を、従来の読み手と新しい読み手で検証する。外部の通信網は使わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG Custom Elements](https://html.spec.whatwg.org/multipage/custom-elements.html)
- [DOM Standard: Shadow Trees](https://dom.spec.whatwg.org/#shadow-trees)
