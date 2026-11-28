# 工房の在庫を読む道具を四つの層に分ける

CS2023 の SF-Overview を扱う。依頼ではJavaScript標準ライブラリのJSON.parseを使用する。ファイルシステムへの要求は概念モデルで、ローカルNodeのfs.readFileで、空白を変えた記録、値0、欠落、不正、存在しないファイルを用いて照合した。装置へのアクセスが必要かはOSのキャッシュなどにも依存する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ライブラリの契約 | 直接 | 書式が異なる同じ値と、値0・欠落・形式違反を実際のJSON解析で区別する。 |
| 四層と依頼の順 | 代替 | 各層の仕事と境界を選び、選択カードで依頼の順と結果が戻る箇所を追う。 |
| ローカルのファイル | 参照実験 | 書式変更後も在庫3、在庫0と欠落は別、不正な記録は形式不正、ファイルがない場合はOSからENOENTを受け取る。 |

四層で仕事を分ける例を扱う。ブラウザーの台帳教材がOSのファイルを直接読むことはない。自由記述の説明、任意のAPI仕様策定、実機での命令や装置の追跡は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification の実行モデル](https://webassembly.github.io/spec/core/intro/overview.html)
- [ECMAScript の JSON.parse](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse)
