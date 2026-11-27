# 薬草の計算表を縦と横に写す

CS2023 の DM-Modeling を扱う。既存の相対・絶対参照の例を再利用し、二方向に写す混合参照と、値が変わった時の合計の依存関係を試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 参照とコピー | 相対・絶対を組み合わせて下の行を計算し、上下・左右のコピーに使う混合参照を選ぶ | Microsoft の相対・絶対・混合参照。既存 sheetResult |
| 再計算 | 束数を5から6に変えて小計と合計を比較する | Microsoft の再計算の説明 |
| 範囲と循環 | 合計セルと小計、条件の境界を区別し、合計自身を含む循環を避ける | Microsoft の循環参照 |

固定の表による参照・集計の代替評価。一般の関数、反復計算、自由な数式の記述、実アプリの使用やファイルの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft 相対・絶対・混合参照](https://support.microsoft.com/en-us/excel/switch-between-relative-absolute-and-mixed-references)
- [Microsoft 再計算](https://support.microsoft.com/en-us/excel/change-formula-recalculation-iteration-or-precision-in-excel)
- [Microsoft 循環参照](https://support.microsoft.com/en-us/excel/remove-or-allow-a-circular-reference-in-excel)
