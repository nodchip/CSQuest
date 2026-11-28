# ボタンと矢印キーで駒を同じ旗まで運ぼう

CS2023 の GIT-Interaction を扱う。駒はボタンでも矢印キーでも同じ道をたどり、旗の場所に着きました。

## 検証の根拠

- ４×４。初期 (列,行)=(1,1)、旗(3,2)。実際のクリックとkeydownは同じ移動関数を呼ぶ。repeatと修飾付きのキーは駒を動かさない。

事前に用意した盤で条件を選んで操作します。自由なゲームの設計・実装、任意のキーや支援機器での互換性は直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
