# 生成した文章と絵が用途に合うか確かめた

CS2023 の AI-SEP を扱う。現に公開されているモデルで使われる生成の用途を整理し、文と絵の失敗がどの用途に影響するか選ぶ。

## 検証の根拠

- Gemma 3 モデルカードの用途・限界と、CompVis モデルカードの構成の限界を参照。各場面の誤りは出力傾向を学ぶための架空例。

実モデルへの入力や出力比較は行わず、固定例で説明を代替。全モデル共通の発生率、実際の運用、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gemma 3 モデルカード](https://ai.google.dev/gemma/docs/core/model_card_3)
- [Stable Diffusion v1-4 モデルカード](https://huggingface.co/CompVis/stable-diffusion-v1-4)
