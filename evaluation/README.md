# Breed identification evaluation

The baseline is commit `f417a8b`. Both versions used the same ConvNeXt backbone, label order, and 0.45 suggestion threshold. On **89 fresh photos** the highest-scoring label matched the dataset label **66 times before and 67 times after**. For photos where the app actually displayed a suggestion, both versions returned 63 correct and 12 incorrect suggestions, with 14 marked unsure.

| Breed | Fresh photos | Before, top label correct | After, top label correct |
| --- | ---: | ---: | ---: |
| Gir | 5 | 4 | 4 |
| Hallikar | 14 | 13 | 13 |
| Ongole | 14 | 14 | 14 |
| Murrah | 14 | 11 | 11 |
| Bhadawari | 14 | 4 | 5 |
| Jafarabadi | 14 | 13 | 13 |
| Surti | 14 | 7 | 7 |

The original Gir demo photo scored 45.7% before and 57.6% after. It is reported separately. Among fresh photos, one additional Murrah image received a wrong suggestion and one fewer Surti image did. One photo's score change does not establish a population accuracy gain.

## Data and method

We sampled breed-labeled photos from the [Cattle-Buffalo-Datatset snapshot](https://huggingface.co/datasets/soumya200123/Cattle-Buffalo-Datatset/tree/d92f85a6d5d74781abb635d9ce9a2443acb966c1). Images smaller than 70 pixels on either side were excluded. We filtered visually similar images across splits using a 64-bit difference hash with Hamming distance at most five. Folder names supplied the reference labels. Different images can still depict the same animal. Overlap with the upstream classifier's training set is unknown.

The first 85 images were used for development. Another 79 were used to evaluate crop strategies and select regularization. Full-frame resizing alone kept top-label accuracy at 65/79 while reducing correct displayed suggestions from 62 to 60. The shipped version instead fits an additive classification layer to the model's 768-dimensional image features, using conditional multinomial loss on seven breeds and L2 regularization (5). After tuning, the layer was refit on all 164 images. The layer applies when the original top label is in that group. If the adjusted first pass selects Gir, the browser averages its logits with a second full-frame pass.

The final 89 images were reserved for evaluation of that pipeline. Browser canvas preprocessing and ONNX Runtime CPU inference produced the batch results. Scores are softmax outputs. Accuracy on other breeds, farms and devices requires further evaluation.

[Per-photo labels, splits, scores and predictions](breed-photo-results.csv)
