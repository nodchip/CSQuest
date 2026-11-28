# 計算のページを順に動かし、最初から同じ順番で札を並べよう

CS2023 の SPD-Interactive を扱う。工房は値を増やして並べ直し、調べた順と結果を別の旅人が再現できるようにしました。

## 検証の根拠

- ノートブックに残る値。値を作る／３、１、２を用意、順に並べる／１、２、３を別の結果として保持、０を足す／元の一覧だけを変える。並べ直すセルはまだ実行していない。
- 道具と再現。言語と環境／例えばJupyterのPythonカーネル。R、Colab、Observableなどで実行の意味が異なる場合もある、順序と入力／最初に作る値、並べ直す条件と、実行する順を示す、確かめ方／状態を空にして、上から必要な処理を実行する。

固定の小さい整列を使います。自由なノートブック作成、すべての言語や分析環境、外部サービスへの保存は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Project Jupyter](https://jupyter.org/)
- [Observable Documentation](https://observablehq.com/documentation/)
