# 道具の名前で呼ぶ手順を探す

CS2023 の FPL-Run-Time を扱う。ハッシュ表の名前探索と衝突、親からの継承、実物によって変わる呼出し先と同じ実物の状態を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ハッシュと探索 | light・heal・waveの入口を共有し、同名と空の欄を順に調べる | 既存 methodHashState、探索履歴の照合 |
| 継承と実物 | Pythonの固定クラスで上書き、親のメソッド、欠けたメソッド、別名と別実物の更新を確認 | Python Data Model、固定の実行結果 |
| 呼び出す仕組み | 名前の照合と、実物の型に対応する表で固定の欄を見る方法を比較 | [メソッド表と環境の検証](workshop-runtime-holders-audit.md) |

固定の線形探索と単一継承の実物を使う。Python処理系が採用する辞書の物理配置、複数継承、任意のハッシュ方式・削除・自由なメソッド表実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Data Model Attribute Access](https://docs.python.org/3/reference/datamodel.html#customizing-attribute-access)
