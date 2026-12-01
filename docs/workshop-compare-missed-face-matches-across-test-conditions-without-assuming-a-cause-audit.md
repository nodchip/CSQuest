# 入口で人を見落とす条件を調べよう

CS2023 の GIT-SEP を扱う。書庫は全体の数字だけに頼らず、読み違いが起きた条件と、利用できなかった人の対応を調べることにしました。

## 検証の根拠

- 合成40組ずつ。誤拒否は2/40=5%、8/40=20%、全体10/80=12.5%。この集計を実際の人口や対象者へ一般化しない。

合成の集計から判断します。個人の照合、肌や髪型による原因の実測、実際の機器の性能や合法性は評価しません。

## 操作型での確認

同一人物の架空の照合結果を条件別に40組ずつ数える。見落としは甲2/40、乙8/40、全体10/80で、割合は5%、20%、12.5%。光をそろえる再試験の例では甲2/40、乙4/40で差が残る。会員札を使う再確認はこの例で見落とされた人を受け入れるが、画像の見落とし率そのものは変えない。架空の試験は実機の精度や原因を証明しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NISTIR 8280: Face Recognition Vendor Test, Demographic Effects](https://nvlpubs.nist.gov/nistpubs/ir/2019/NIST.IR.8280.pdf)
- [NIST FRTE: Demographic Effects in Face Recognition](https://pages.nist.gov/frvt/html/frvt_demographics.html)
