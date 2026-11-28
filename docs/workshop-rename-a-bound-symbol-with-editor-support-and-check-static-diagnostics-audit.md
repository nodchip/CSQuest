# 同じ名前の別物を残して、関数と参照先を揃えよう

CS2023 の SE-Refactoring を扱う。工房は前からの使い方を確かめ、変更した理由を記録しました。

## 検証の根拠

- 変えたい関数／定義と、実際にその定義を呼ぶ場所、別の内側の関数／同じ綴りでも別の定義なら変更しない、文書の言葉／自動で変えず、使い方や公開契約として確認。
- 型の検査／数が必要な操作に文字を渡すと指摘される、参照の候補／定義と関係する使用を確認、実行で調べる／内容が同じ結果を返すことと、関連する古い操作を試す。
- TypeScript 5.9.3 言語サービスの findRenameLocations で rename 対象は行 1、2、5 だけ。行３の文字列と行４の同名で別の定義・参照は候補外。型診断は2345。

型が付いた小さな例です。実IDEの全機能、任意のコードの整理と動的に決めた参照の網羅は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TypeScript: Language Service API](https://github.com/microsoft/TypeScript/wiki/Using-the-Language-Service-API)
