# AR-Quantum：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.108–109。[既存の調査](ar-quantum.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。親子の重複は集計時に検討する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 量子計算の原理 | 部分 | 74・676・1214・1215で干渉・測定・相関の固定例を扱う。一般の原理と実験は未評価。 |
| 1a | KA Core | 波動と粒子の二重性 | 検証済み | 一個ずつの光子の検出、二経路の振幅の合成、位相差と経路情報、単一の検出と分布の比較。 |
| 1b | KA Core | 二重スリット実験と不確定性 | 検証済み | 経路の振幅と検出分布、経路の記録、ガウス波束の位置・運動量の標準偏差と不確定性の下限。 |
| 1c | KA Core | 量子ビット、重ね合わせ・干渉・測定、光子 | 検証済み | 光子の偏光と二準位、相対位相を含む重ね合わせ、直交基底と確率、理想測定後の更新。 |
| 1d | KA Core | 二量子ビット、もつれ、ベル状態、通信不能定理 | 検証済み | 四ベル状態、共同分布と周辺分布、局所操作、CHSHの古典的上限と理想相関。 |
| 2 | KA Core | 重ね合わせ・測定・ユニタリー発展の公準 | 検証済み | 正規化した複素振幅、ユニタリーな発展と内積・可逆性、射影測定の確率と結果で条件付けた状態。 |
| 3 | KA Core | 一量子ビットゲート X・Z・H | 検証済み | 三ゲートの行列による作用、複素振幅、Hでの干渉、合成順、二回適用した逆操作。 |
| 4 | KA Core | 二量子ビットゲート、テンソル積、行列 | 検証済み | 振幅の四成分とテンソル積、CNOTの置換と制御方向、制御Zの対角位相、Hとの合成。 |
| 5 | KA Core | 複製不能定理と量子テレポーテーション | 検証済み | 非直交状態の内積、未知状態の複製不能、ベル対、二ビットの測定・古典通信・条件付き補正。 |
| 6 | KA Core | 量子アルゴリズム | 部分 | 610・820〜822・1221・1222で限定された探索や周期の例を操作。一般の実装と実機は未評価。 |
| 6a | KA Core | Bernstein–Vazirani と Simon のアルゴリズム | 検証済み | BVの偶奇・位相・H、SimonのXOR差と直交する測定条件、独立な条件と古典後処理。 |
| 6b | KA Core | Mach–Zehnder 干渉計での Deutsch–Jozsa | 検証済み | 二経路に位相を付ける一ビット例、三ビットの一定・平衡の判定。 |
| 6c | KA Core | Shor の因数分解 | 検証済み | 余りの周期、逆QFTの分布、分数の分母を使った周期候補の検査。 |
| 6d | KA Core | Grover の探索 | 検証済み | 位相反転、振幅の拡散、複数解での反復と過剰反復、問い合わせと準備の費用。 |
| 7 | KA Core | 実装上の観点 | 部分 | 1216〜1218で量子ビット方式・読取り・制御の模型を比較。実機と一般の方式は未評価。 |
| 7a | KA Core | 量子ビットの物理的実装 | 検証済み | 五方式の二状態と操作の代表例。 |
| 7b | KA Core | QPU の古典制御 | 検証済み | 途中測定、フィードフォワードと条件付き操作、制御の遅延。 |
| 7c | KA Core | 誤りの緩和・制御、NISQ とその先 | 検証済み | 方向別の較正からの補正、三ビット反転訂正と限界、長い計算の保護。 |
| 7d | KA Core | 測定手法 | 検証済み | 検出の信号、古典の値への変換、方向ごとの誤読と検出損失。 |
| 8 | KA Core | 新しい応用 | 部分 | 839・1219・1220で暗号・量子通信・断熱方式の限定例を操作。実用方式の安全性と実機は未評価。 |
| 8a | KA Core | 耐量子暗号 | 検証済み | 耐量子暗号の用途、ML-KEMとML-DSA、実ライブラリの正しい組と拒否、棚卸し・相互運用の移行条件。 |
| 8b | KA Core | 量子インターネット | 検証済み | 短い量子リンク、もつれ交換とベル測定、古典の成功通知、損失と量子記憶、条件付き成功と再試行。 |
| 8c | KA Core | 断熱量子計算と量子アニーリング | 検証済み | 基底状態、補間、最小エネルギー間隔、時間発展と測定、エネルギー最小化。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 粒子として生成・検出され波として伝わる対象と確率分布を論じる | ゲーム内の代替評価を検証済み | 用意と検出を一個ずつ扱い、二つの経路の合流で現れる確率分布と、記録が残る場合の違いを選ぶ。 |
| 2 | KA Core | 量子の確率的性質を論じる | ゲーム内の代替評価を検証済み | 同じ分布を持つ異なる状態の別基底での予測、単一事象の不確かさ、測定結果を条件とする次の分布。 |
| 3 | KA Core | 非古典的相関と超光速通信不能について考察 | ゲーム内の代替評価を検証済み | ZとXの四状態の相関、CHSHの比較、片側の分布が局所選択によって変わらない例を固定選択で説明する。 |
| 4 | KA Core | 量子並列性と建設的・破壊的干渉の役割を説明 | ゲーム内の代替評価を検証済み | 位相問い合わせから振幅の合流と判定までを、出力確率を見ながら選択で説明する。 |
| 5 | KA Core | Shor の QFT の役割をコードから分析 | ゲーム内の代替評価を検証済み | 既存のperiod-qft.jsのpositions、transformed、pと古典の検査を選択でたどる。 |
| 6 | KA Core | シミュレーターで Shor のプログラムを作り古典部分を示す | ゲーム内の代替評価を検証済み | 用意、余りを結び付ける操作、逆QFT、測定、分母と最大公約数の古典検査を有限模型の選択操作で組む。 |
| 7 | KA Core | 各種量子ビットの物理方式の特徴を列挙 | ゲーム内の代替評価を検証済み | 媒体・操作・検出信号の違いと、既知状態での較正を選ぶ。 |
| 8 | KA Core | 断熱方式とゲート方式及び適する問題を比較 | ゲーム内の代替評価を検証済み | 補間する状態とHゲートの例、時間、装置、問題の表現、結果の検証を選んで比べる。 |

依頼839の公開札３枚と秘密・誤差の関係、小さい合同算術での復元、改変による読取りの変化を [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) と [Regev の LWE 解説](https://www.cs.columbia.edu/~tal/4261/Regev_lwesurvey.pdf)に照らして確認。模型は ML-KEM ではなく、実用上の安全性を示さない。`tests/lwe-courier.test.js` は全28条件の復元と、誤差を −1・0・1 に限る公開札からの17²候補の全探索を検査する。３候補が残り、少数の札から秘密が一意に定まるとも主張しない。

依頼74の光子と二つの道の説明は [MIT の干渉計の解説](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/ef731c1b91d77a6db003f6c27e300d25_MIT8_03SCF16_Textbook.pdf) 8.3.3 節を参照。H による確率は `tests/qubit.test.js` で検査する。二重スリットの空間分布や実機の実験は扱わない。

依頼1214の二重スリットと経路情報は [MIT の講義資料](https://ocw.mit.edu/courses/sts-042-einstein-oppenheimer-feynman-physics-in-the-20th-century-fall-2020/mitsts_042j_f20_lecnote_doubleslit.pdf) を参照。４区画に限った振幅の和と経路を区別する場合の確率の和、位相反転を `tests/double-slit.test.js` で検査する。実際の空間分布を再現するものではない。

依頼1215の位置と運動量の不確定性とガウス波束は [MIT 量子力学の講義資料](https://ocw.mit.edu/courses/8-321-quantum-theory-i-fall-2017/2ecc07c095d8ae56600f7145c6fb4a6a_MIT8_321F17_lec5.pdf) を参照。位置・運動量の正規密度を数値積分して規格化と分散を `tests/wave-packet.test.js` で照合。最小不確定性を持つ固定例であり、一般の量子状態や時間発展は未評価。

依頼1216は [NIST の方式比較](https://www.nist.gov/quantum-information-science/quantum-computing-explained)、[IBM の共振器読取り](https://quantum.cloud.ibm.com/docs/en/tutorials/readout-error-mitigation-sampler)、[NIST のイオン蛍光読取り](https://www.nist.gov/publications/state-readout-trapped-ion-qubit-using-trap-integrated-superconducting-photon-detector)を参照。`tests/qubit-devices.test.js` は各工房の27組合せと保存・達成条件を検査する。指定された例以外の組合せを不可能と主張しない。

依頼1217の読取り誤差の較正・分布の補正・負の推定値は [IBM の解説](https://quantum.cloud.ibm.com/docs/en/tutorials/readout-error-mitigation-sampler)を参照。`tests/readout-mitigation.test.js` は非対称な読み違い率、順方向・逆方向と範囲外、保存・達成条件を検査。誤り率の変動、有限回の統計モデル、他の誤りや実機は扱わない。

依頼1218は [IBM の反復符号](https://quantum.cloud.ibm.com/learning/en/courses/foundations-of-quantum-error-correction/correcting-quantum-errors/repetition-codes)と[古典フィードフォワード](https://quantum.cloud.ibm.com/docs/en/guides/execute-dynamic-circuits)を参照。`tests/syndrome-control.test.js` は８種類の X 反転マスクの合図、２つの反転と位相反転の限界、保存・達成を検査。測定と制御に誤りのない固定模型で、実機・一般の誤り訂正を評価しない。

依頼1219は [Farhi らの断熱量子計算](https://arxiv.org/abs/quant-ph/0001106)と [D-Wave の解説](https://docs.dwavequantum.com/en/latest/quantum_research/quantum_annealing_intro.html)を参照。模型は H(s)=−(1−s)X∓sZ の基底状態で、`tests/adiabatic-lantern.test.js` が固有値、確率、エネルギー差と保存・達成を検査する。実時間発展や一般問題の効率を評価しない。

依頼1220は [NIST の量子中継と通信](https://www.nist.gov/programs-projects/quantum-communications-and-networks)を参照。`tests/entanglement-swap.test.js` で４量子ビットの４測定結果の確率・２種類の相関・補正と、結果を無視したときの両端の混合状態を検査。理想的な単一の中継であり、実機の損失や安全性は未評価。

依頼1221は [IBM の Deutsch 問題](https://quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/quantum-query-algorithms/deutsch-algorithm)と [MIT の Deutsch–Jozsa 講義](https://ocw.mit.edu/courses/22-51-quantum-theory-of-radiation-interactions-fall-2012/693972cea9cf9da5e4e9e86fbc72c9e7_MIT22_51F12_Notes.pdf)を参照。`tests/deutsch-interferometer.test.js` は全４関数の干渉、全体位相と分類、保存・達成を検査する。理想的な１ビットの位相問い合わせで、一般の入力や補助量子ビットは未評価。

依頼1222は [IBM の Shor のアルゴリズム](https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm)と [MIT の量子フーリエ変換](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2016/766eb82809dd269944b11e838ed1814b_MIT8_06S16_chap5.pdf)を参照。`tests/period-qft.test.js` は周期２・４の条件付き状態６種の逆 QFT の確率と複素位相を照合し、依頼610の後処理を再利用する。周期が16を割る固定例であり、一般の位相推定、ゲート回路、プログラム作成とコード分析は評価しない。

操作、検証、評価の範囲は[二つの経路を通った光の記録が揃いました](workshop-send-one-light-mark-through-two-paths-audit.md)を参照。

操作、検証、評価の範囲は[すき間の先の模様を読み取れました](workshop-read-the-pattern-behind-two-narrow-slits-audit.md)を参照。

操作、検証、評価の範囲は[光子を測る向きを使い分けられました](workshop-turn-the-glass-to-measure-a-qubit-audit.md)を参照。

操作、検証、評価の範囲は[離れた二つの塔の記録が揃いました](workshop-compare-the-paired-marks-from-two-towers-audit.md)を参照。

操作、検証、評価の範囲は[光を読む時と操作する時を分けられました](workshop-decide-when-to-read-the-light-audit.md)を参照。

操作、検証、評価の範囲は[三つのゲートで光の答えを選べました](workshop-turn-three-gates-to-guide-the-light-audit.md)を参照。

操作、検証、評価の範囲は[二本の光に共同の計算を行えました](workshop-follow-the-control-between-two-light-rails-audit.md)を参照。

操作、検証、評価の範囲は[離れた塔で光の状態を復元できました](workshop-send-two-marks-to-restore-the-light-audit.md)を参照。

操作、検証、評価の範囲は[二種類の隠れた規則を読み取れました](workshop-read-the-rule-hidden-in-the-paired-tiles-audit.md)を参照。

操作、検証、評価の範囲は[二つの出口で規則を見分けられました](workshop-send-two-phases-to-the-right-exit-audit.md)を参照。

操作、検証、評価の範囲は[札の間隔を鏡の山から読み取れました](workshop-find-the-rhythm-in-the-fourier-mirrors-audit.md)を参照。

操作、検証、評価の範囲は[二十一枚の札を二つの約数で並べられました](workshop-build-a-period-trial-for-the-boxes-audit.md)を参照。

操作、検証、評価の範囲は[当たりの棚に届きやすくなりました](workshop-make-the-marked-shelves-easier-to-find-audit.md)を参照。

操作、検証、評価の範囲は[五つの量子ビットを信号で見分けられました](workshop-match-the-qubit-to-the-signal-it-leaves-audit.md)を参照。

操作、検証、評価の範囲は[光の違いを読んで補正できました](workshop-read-the-two-checks-before-correcting-the-light-audit.md)を参照。

操作、検証、評価の範囲は[用途に合う封印で記録を運べました](workshop-choose-the-new-seal-for-each-message-audit.md)を参照。

操作、検証、評価の範囲は[離れた塔を一つの対で結べました](workshop-join-the-light-pairs-between-three-towers-audit.md)を参照。

操作、検証、評価の範囲は[谷の模型で一番低い答えを見つけました](workshop-change-the-valley-slowly-to-find-the-lowest-place-audit.md)を参照。
