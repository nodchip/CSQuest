# 波止場の名前を検索の命令と分けて扱おう

CS2023 の SEC-Coding を扱う。係は記号を含む波止場名も、そのまま検索できるようになりました。

## 検証の根拠

- 名前を受け取る境界。値を直接つなぐ案／入力によって文の構造が変わる余地がある、値を別に渡す案／先に定めた構造の、名前の位置へ一つの値を渡す、記号をすべて禁じる案／正規名も検索できなくなる。
- 実行の照合と新しい設定。実際のSQLite検索／L'anse → １件、North Dock → ０件、行数は２のまま、名前／問い合わせに渡す値、並べる列／名前か番号か。くり返し使う二つの構造から選ぶ。
- Node v26.13.1 の node:sqlite。プリペアド文に実際に L'anse を値として渡すと1行、North Dock は0行。照合前後で登録行は2行。

Node v26.13.1 のSQLiteで安全な検索を確認しました。攻撃用入力、脆弱な検索の実行、任意のアプリでの防御の実証は対象外です。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
