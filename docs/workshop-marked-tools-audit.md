# 記録する道具に目印を付け、確認する係を置く

CS2023 の FPL-Aspect を扱う。Javaの注釈を付けた操作を直接、または注釈を読む処理から呼んで比較する。直接の関数呼出しやIDEの変更支援を、適用箇所が見える代案として比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 注釈と実行 | 直接の書込みでは記録なし、注釈を読む入口では書込・修理だけ記録 | Java 21 の RUNTIME アノテーションと isAnnotationPresent で実行 |
| 明示の代替 | 共通の関数への呼出しを置く。IDEは変更対象を示し、呼出しへ置換する作業を支援 | IDE のリファクタリングの公式資料と固定の変更案 |
| 変更対象 | 修理を加え、読み込みへ変更を入れない | 対象と結果の固定表で比較 |

固定メソッドについて代案の選択を評価する。IDE 自体は起動せず、自由な注釈の定義、注釈プロセッサの開発、実用のリファクタリングの検証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle Java Annotations](https://docs.oracle.com/javase/tutorial/java/annotations/)
- [Microsoft Visual Studio Extract Method](https://learn.microsoft.com/en-us/visualstudio/ide/reference/extract-method)
