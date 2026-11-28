# 作業をつなぐシェルと、OSへ頼む道具を使う

CS2023 の OS-Purpose を扱う。実験はWindows PowerShellのGet-ContentとWhere-Objectを使い、同じ一時ファイルをNode.jsのreadFileSyncで開いた。操作の入力は選択カードで、固定の行や終了時の値を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| シェルとプログラムの入出力 | 代替 | 実シェルの読み出し、絞り込み、個数の計算を順に置く。Nodeの同じファイルを読む処理の結果と比べる。 |
| プロセスに渡す値 | 代替 | ローカルでプロセスが環境のworkshopを取得し、出力で値を返すこと、別の子の終了が7になることを確認して、用途を選ぶ。 |

実際のコマンドを自由に入力する能力、他のシェルの全種類の入出力、任意のOS APIやエラーへの対処を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft PowerShell About Pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
