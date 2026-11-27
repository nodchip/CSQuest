# 届いた道具を囲いの中で試す

CS2023 の FPL-Run-Time を扱う。JVMのロード・リンク・初期化、実行ごとの枠、命令を動かす前の検証と、実際のWebAssemblyの狭い外部機能を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| VMの開始と検証 | JVMのロード・リンク・初期化と、簡略のスタック型の検証。別にWebAssemblyで切れた用例が拒否されることも確認 | JVMS §5、WebAssembly Core Validation |
| 並行する実行 | 二つの枠に値を持ち、共有する一つの値は順に更新する | JVMS §2.5、固定の順序の模型 |
| 受け取った部品の隔離 | Clangで一つの外部関数を要求するWebAssemblyを生成し、Nodeで不足時にLinkError、emitだけを渡すと8になることを確認 | WebAssembly Security、実際のローカルVM |

ゲームは固定の札を使い、実際のVMの試行はローカルの特定用例で確認した。任意の外部コードの安全性の証明、VMの実装、並行処理の形式検証、隔離全体の保証は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [JVMS Loading, Linking, and Initializing](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-5.html)
- [JVMS Run-Time Data Areas](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5)
- [WebAssembly Validation](https://webassembly.github.io/spec/core/valid/index.html)
- [WebAssembly Security](https://webassembly.org/docs/security/)
