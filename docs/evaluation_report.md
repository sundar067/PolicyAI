# Evaluation Report Template

Run `POST /api/evaluation/run` after uploading the supplied sample policies.

The endpoint reports:
- Retrieval Precision@K against a small set of expected keywords.
- Citation correctness: whether returned citations reference retrieved document chunks.
- Grounding proxy: whether answer terms overlap with retrieved evidence.
- Abstention behaviour: whether the system abstains on the unanswerable test question.

These are lightweight demonstration metrics. Record actual returned values, inspect failure examples, and do not claim them as clinical/production-grade accuracy.

## Required demo cases
1. Directly answerable: travel claim deadline.
2. Cross-document comparison: Travel Policy v1 vs v2.
3. Unanswerable: automatic exception approval, where no supplied policy clause establishes it.
