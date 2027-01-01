# Visible breed suggestions

The comparison uses the suggestion a visitor sees after the Gir full-frame check and uncertainty cutoff. Each version saw the same 210 held-out images, 30 for each breed. The baseline is commit `5d5f49c`.

| Folder label | Correct before → after | Wrong before → after | Unsure before → after |
| --- | --- | --- | --- |
| Gir | 17 → 20 | 6 → 7 | 7 → 3 |
| Murrah | 25 → 24 | 3 → 4 | 2 → 2 |
| Surti | 18 → 17 | 6 → 5 | 6 → 8 |
| Bhadawari | 15 → 16 | 8 → 9 | 7 → 5 |
| Jafarabadi | 20 → 23 | 2 → 2 | 8 → 5 |
| Hallikar | 24 → 25 | 4 → 3 | 2 → 2 |
| Ongole | 30 → 29 | 0 → 0 | 0 → 1 |
| **All** | **149 → 154** | **29 → 30** | **32 → 26** |

## Training and cutoff selection

A frozen ConvNeXt backbone supplied 768 features per image. A linear layer trained on 909 additional labeled images adjusts the seven target scores using L2-normalized features. We fit the layer as a correction to the prior scores, with multinomial cross-entropy, 4% label smoothing and L2 regularization (0.1). The prior model’s target-group gate and Gir second pass still apply.

We compared linear and kernel adjustments, regularization strengths, prior-score weights and five cutoffs using 140 separate validation images. Selection favored more correct visible suggestions with constraints on validation errors and Gir coverage. On validation, correct/wrong/unsure counts changed from 104/16/20 to 108/13/19. No final evaluation images were used in that choice. The selected cutoff is 0.40 for the seven target predictions and 0.45 elsewhere.

| Held-out comparison | Correct | Wrong | Unsure |
| --- | ---: | ---: | ---: |
| Previous model, previous cutoff | 149 | 29 | 32 |
| Previous model, selected cutoff | 153 | 31 | 26 |
| Updated model, previous cutoff | 152 | 28 | 30 |
| Updated model, selected cutoff | 154 | 30 | 26 |

## Sources and limitations

The split contains 1,259 images. We sampled from the breed folders in two Kaggle datasets, filtered small images, and screened for near-duplicates with difference hashes, including mirrored images and previously used reference photos. We excluded the redundant train-directory copy in the first archive. Labels come from the source folders. Animal identities and overlap with upstream pretraining data are unknown. Some web images may be mislabeled or depict illustrations. The other nine supported breeds and field accuracy were outside this benchmark. [Indian Cattle and Buffalo Breeds Dataset](https://www.kaggle.com/datasets/birendranathnandi/indian-cattle-and-buffalo-breeds-dataset) · [Indian Buffalo Dataset](https://www.kaggle.com/datasets/atharvadarpude/indian-buffalo-dataset)

The split manifest identifies the archive member and original file hash. The test results use Chromium canvas preprocessing and ONNX Runtime CPU inference. Scores are rounded for export. [Split manifest](split.csv) · [Per-photo suggestions](held-out.csv)
