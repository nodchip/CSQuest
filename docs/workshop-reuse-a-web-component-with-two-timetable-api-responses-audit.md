# 同じ案内の部品で、東と西の時刻を表示しよう

CS2023 の SPD-Web を扱う。港は同じ案内部品を二か所に置き、それぞれの受付の結果を表示しました。

## 検証の根拠

- 部品に渡す情報。案内を置く画面／東・西の窓口名を、部品の名前の枠へ渡す、受付の応答の例／東は運航の時刻、西は利用できず最後に確認した案内を渡す、表示する部品／同じ構造と操作を使い、窓口ごとの応答を表示。
- 公開の約束と内部。API／返す項目の型、成功や利用できないときの状態を決める、部品／文書の見える部分を組み、適切な名前のボタンで操作できる、以前の使い手／使う項目が変わらないか、以前の状態でも読めるかを確認。
- Edgeの狭い幅213pxで２つの実カスタム要素を作り、シャドウルート２件。東をSpaceで読むと09:10、西は未確認のまま。次のTabで西へ移りEnterを押すと08:50の控えを取得。

実ブラウザーのカスタム要素と、決めた二つの応答を使います。外部の API、自由な部品の実装、すべてのブラウザーや支援技術は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG Custom Elements](https://html.spec.whatwg.org/multipage/custom-elements.html)
- [DOM Standard: Shadow Trees](https://dom.spec.whatwg.org/#shadow-trees)
