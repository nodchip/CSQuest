# 二人が記録に触れた順序を調べる

CS2023 の FPL-Analysis を扱う。同じ場所へのアクセスの鍵集合を比較し、合図による順序で解消した候補と、宣言した鍵の不足を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 記録 | 同じ場所に触れた四つの組から候補二つを選択 | 既存の鍵集合の評価器を再利用 |
| 順序 | 書込み→合図を送る→受け取る→読取りを確認 | 同じ合図を受けてから読む場合に限る。解放・取得による受渡しの実測は依頼「記録の順序を調べる」で照合 |
| 静的検査 | 鍵の宣言に対し鍵を取らない書込みだけ警告 | 小さなC++例を Clang -Wthread-safety で実際に解析。危険な実行は不要 |

二つのアクセスを対象にした鍵集合の教材。Eraserの全アルゴリズムやあらゆる実行経路、同期規則の安全性を評価しない。任意のコードの修正は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Eraser の論文](https://web.stanford.edu/class/cs240/readings/eraser.pdf)
- [Clang Thread Safety Analysis](https://clang.llvm.org/docs/ThreadSafetyAnalysis.html)
