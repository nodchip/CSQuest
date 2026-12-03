# 窓口が止まっても、次の係に帳面を返そう

CS2023 の SE-Construction を扱う。

## 検証の根拠

実際に例外を受けて最後に帳面を戻す模型を動かす。元のNode.jsの比較でも正常、想定済み拒否、予想外の失敗の三経路で解放を確認した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Construction 対応表](coverage-se-construction.md)
