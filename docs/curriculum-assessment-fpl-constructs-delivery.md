# FPL-Constructs：領域固有言語と表現の比較の教材評価

評価日：2026-11-05。[CS2023 印字 p.144](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の Non-core トピック11・学習成果２と、[IBM Research の領域固有言語の研究](https://research.ibm.com/publications/software-design-using-uml-for-empowering-end-users-with-an-external-domain-specific-language)を参照し、依頼1245を確認した。両項目の判定は「部分」。

依頼では２種類の配達について、薬草と行き先を指定した専用命令が４操作に展開される模型と、細かい操作を直接選ぶ模型を比較する。専用命令は短く指定できる一方、この例では途中の点検を挟めない。プログラムの構造と表現の限定例であり、実言語の設計・構文解析、一般の表現力、品質・生産性の実測や自由な議論は評価しない。

`tests/delivery-language.test.js` の２テストは展開される操作、誤配達、２依頼・両方式・点検・途中記録を検査する。ローカル版の390px幅で２依頼の両方式と振り返りを操作し、達成を確認した。この固定例を解けることは、一般的な言語設計やプログラム記述の能力の証明ではない。

工房の依頼で再評価した。操作と評価の範囲は[検証記録](workshop-modelled-machines-audit.md)を参照。

工房の依頼で再評価した。操作と評価の範囲は[検証記録](workshop-task-languages-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

## 2026-12-03 の再評価

扉と橋の依頼で、短い指示を展開してから条件に応じて実行した。共通の組み立て器に別々の規則を渡し、安全確認前・誤った操作・不足した規則の結果を調べた。単体テストと幅390px・1280pxのローカルブラウザーで、操作、途中保存、再開と達成を確認した。評価の対象は固定の指示と有限状態の模型である。[検証記録](workshop-modelled-machines-audit.md)

同日、FPL-Constructs の Non-core トピック11を再確認した。明るさで台帳を絞る処理、観測の列を作る処理、灯りの境界、前の刻を使う合図、二つの入力を組み合わせる仕掛けを、固定の模型とローカルのブラウザーで動かした。評価範囲は五つの例で使う操作と結果の比較に限る。[検証記録](workshop-task-languages-audit.md)
