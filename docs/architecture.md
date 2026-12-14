# Architecture

1. React sends files and questions to Express.
2. Express validates file type/size and stores the upload.
3. Extraction service extracts PDF page text, DOCX text or TXT text.
4. Chunking service creates passages with document/version/page metadata.
5. Embedding service creates normalized sentence vectors using Transformers.js.
6. Chunks and vectors are stored in MongoDB inside the document record.
7. On a question, access filtering and approved-version filtering run before cosine similarity retrieval.
8. Retrieved passages are sent to Groq as evidence. The prompt explicitly instructs the model to abstain when evidence is insufficient.
9. Citation service builds citations from retrieved chunks.
10. Chat and audit records are saved to MongoDB.

## Security
The demo uses a role header only to demonstrate visibility filtering. It is not secure authentication. Replace it with JWT/session identity and server-side role assignment before real deployment.
