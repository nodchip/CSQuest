# 三つの文字から照合用の印を計算できました

CS2023 の AL-Foundational を扱う。短い札の元の長さ、使う語、固定長のハッシュを順に照合した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 公開の短い固定入力の照合 | 直接 | PythonでFIPS 180-4の一ブロックの処理を計算し、abc・空・Helloの出力をhashlibと比較した。abcのW0/W15/W16は61626380/00000018/61626380。 |

短い公開文字列、一ブロックの固定例。認証の操作、衝突耐性の証明、任意のメッセージ、暗号の実装を行う能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Secure Hash Standard FIPS 180-4](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)
- [Python hashlib](https://docs.python.org/3/library/hashlib.html)
