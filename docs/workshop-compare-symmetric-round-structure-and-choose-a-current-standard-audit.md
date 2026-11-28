# 共通鍵の方式が、いくつもの操作を重ねる理由を知ろう

CS2023 の SEC-Crypto を扱う。工房は模型の各操作の働きを知り、現用の封印には調べられた標準を選びました。

## 検証の根拠

- ラウンドの役割。非線形の置換／入力と出力の単純な線形関係を避ける、並べ替えと混合／一部の変化が別の場所にも影響するようにする、鍵の情報を組み合わせる／結果を鍵に依存させる。
- 解析で見る性質と現行の方式。線形解析／線形な関係が偶然より成り立ちやすい偏りがないか、差分解析／入力の差によって出力の差が特定の形に偏るか、DES と AES／歴史上のDESは鍵が短い。AES は別の構造で現用の標準に使われる。

部品の模型と、解析で何を見るかの選択です。実方式の解析、攻撃の立案・実行、任意の暗号の安全評価は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST FIPS 197 Advanced Encryption Standard](https://csrc.nist.gov/pubs/fips/197/final)
- [NIST FIPS 46-3 Data Encryption Standard（廃止）](https://csrc.nist.gov/pubs/fips/46-3/final)
