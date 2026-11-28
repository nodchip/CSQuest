# 試した分岐と、試した環境を別々に数えよう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- 空きがある１件だけ／100％／50％、満員、0、整数でない値を加える／100％／100％、どちらも／この短い関数だけ／すべての入力や組合せを示さない。
- Edgeの狭い表示／新規と再開を確かめる、Edgeの広い表示／同じ用件と読み戻しを確かめる、別のブラウザー、OS、支援技術／ここでは動かしていない。
- Node.js v26.13.1 の2つの TAP 終了報告（行％・分岐％・関数％）。一件のみ # slots.mjs ／ 100.00 ／    50.00 ／  100.00 ／、追加後 # slots.mjs ／ 100.00 ／   100.00 ／  100.00 ／。

実際の単一関数とゲーム内の操作の固定の例です。実ソフトウェア全体、どの環境でも動くこと、テストコードの自由な実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js: Collecting code coverage](https://nodejs.org/api/test.html#collecting-code-coverage)
