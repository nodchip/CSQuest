# 祭りの道具に点検の決まりを受け継がせる

CS2023 の FPL-OOP を扱う。部品となる二つのクラスを組み合わせ、共通の点検操作を再利用する階層を作る。Python の上書きと協調する super() を追い、順序の衝突を判定する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| クラス階層を組む | 点検を根で使い回す三つの継承関係を選ぶ。関係の不足や余計な関係は失敗 | 固定案の組立てと実行 |
| 上書きと協調する呼出し | 単独のLightと、親の順が違うFestival・Mirrorについて探索順と実行順を比較 | Python で実行し、ゲームでは mro-merge の探索を再利用 |
| 順序の衝突 | Light優先とRecord優先を同時に課し、Pythonのクラス定義が失敗することを確認 | Python TypeError と既存の探索順の模型 |

固定された道具・操作の継承関係を組み、動作を検査する代替評価。新規ドメインの自由なクラス設計、コードの自由記述、他言語での継承規則は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python のメソッド解決順](https://docs.python.org/3/howto/mro.html)
- [Python super()](https://docs.python.org/3/library/functions.html#super)
