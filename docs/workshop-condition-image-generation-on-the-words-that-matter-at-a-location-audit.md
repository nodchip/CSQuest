# 描いている場所から、文の必要な語を参照した

CS2023 の AI-SEP を扱う。潜在表現から画像への流れを読み、文の条件付けを attention で計算し、結果を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| S | t | a | b | l | e |   | D | i | f | f | u | s | i | o | n |   | v | 1 | - | 4 |   | の | モ | デ | ル | カ | ー | ド | で | 、 | テ | キ | ス | ト | エ | ン | コ | ー | ダ | 出 | 力 | を | 潜 | 在 | 拡 | 散 | の |   | U | - | N | e | t |   | に | ク | ロ | ス | ア | テ | ン | シ | ョ | ン | で | 渡 | す | 流 | れ | を | 確 | 認 | 。 | 教 | 材 | 計 | 算 | は |   | s | o | f | t | m | a | x | ( | l | n | 2 | , | 0 | ) | = | ( | 2 | / | 3 | , | 1 | / | 3 | ) | 、 | 値 | 6 | 。 |

少数の値の固定模型。モデルの実行、重みの解釈の十分性、実用の精度や計算量は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stable Diffusion v1-4 モデルカード](https://huggingface.co/CompVis/stable-diffusion-v1-4)
- [潜在拡散の原論文](https://arxiv.org/abs/2112.10752)
