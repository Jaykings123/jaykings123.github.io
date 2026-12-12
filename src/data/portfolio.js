// Every fact here comes from the September 2026 résumé, the DocMatchNet-JEPA paper,
// or the public GitHub repositories. Nothing is estimated or rounded up.

export const person = {
  name: 'Jay Viramgami',
  role: 'AI/ML engineer',
  focus: 'agentic workflows, natural-language-to-data systems, RAG pipelines and private LLM infrastructure',
  city: 'Ahmedabad',
  timeZone: 'Asia/Kolkata',
  email: 'viramgamijay@gmail.com',
  resume: '/files/Jay_Viramgami_Resume_2026-09.pdf',
  links: [
    { label: 'GitHub', href: 'https://github.com/Jaykings123' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jay-viramgami' },
    { label: 'X', href: 'https://x.com/jayviramgami075' },
  ],
  updated: { iso: '2026-12', label: 'December 2026' },
};

export const projects = [
  {
    id: 'agent-harness',
    title: 'Production agent harness',
    summary: 'A TypeScript runtime that plans, asks for approval and finishes multi-step tasks with tools it finds at run time.',
    fact: '117 automated tests',
    body: [
      'The runtime discovers tools while it runs and builds adapters from their schemas. Skills are scoped to each request, planning is bounded, and the agent keeps going across several steps until the objective is met.',
      'Every run keeps durable state. Approvals are cryptographically scoped, an approved action runs exactly once, and progress streams over SSE. Runs can be cancelled, and each outcome is marked verified or unverified.',
      'Research, data, email, image and video workflows pass 117 automated tests, plus build, lint, type-check, live-read, approval and artifact-verification gates.',
    ],
    steps: [
      { label: 'Objective' },
      { label: 'Find tools', detail: 'schema adapters' },
      { label: 'Plan', detail: 'bounded' },
      { label: 'Approve', detail: 'scoped signature' },
      { label: 'Run once', detail: 'idempotent' },
      { label: 'Verify', detail: 'outcome' },
    ],
    stack: ['TypeScript', 'React', 'Serverless workers', 'Durable SQL storage', 'MCP', 'SSE', 'JSON Schema', 'Cryptographic signing'],
    links: [],
  },
  {
    id: 'tallyask',
    title: 'TallyAsk',
    summary: 'Accounting questions in plain language, answered from read-only SQL by a planner model small enough for an iPhone.',
    fact: 'Gemma 3 270M on iPhone',
    body: [
      'Gemma 3 270M, fine-tuned with LoRA on 6,686 examples, turns a question into a structured accounting query plan. Quantized to Q5_K_M GGUF, the planner runs on an iPhone through llama.cpp.',
      'The plan never reaches the database as written. An API boundary guards and compiles it, with allowlisted databases, SQL validation, read-only PostgreSQL transactions, statement timeouts, row caps and trace IDs, behind a private model proxy.',
      'An evaluation ladder checks JSON validity, critical-slot accuracy, SQL compilation and execution, latency, and whether the results match the business figures. The TinyLM test suite has 152 passing tests.',
    ],
    steps: [
      { label: 'Question', detail: 'plain language' },
      { label: 'Planner', detail: 'Gemma 3 270M' },
      { label: 'Query plan', detail: 'structured JSON' },
      { label: 'Guard', detail: 'validate, compile' },
      { label: 'PostgreSQL', detail: 'read-only' },
      { label: 'Answer' },
    ],
    stats: [
      { value: '6,686', label: 'fine-tuning examples' },
      { value: '152', label: 'passing tests' },
      { value: 'Q5_K_M', label: 'GGUF planner on iPhone' },
    ],
    stack: ['Python', 'Flask', 'PostgreSQL', 'pytest', 'PyTorch', 'PEFT/LoRA', 'llama.cpp', 'Flutter', 'Swift'],
    links: [],
  },
  {
    id: 'glm-inference',
    title: 'Private GLM-5.2 inference',
    summary: 'A private, OpenAI-compatible LLM service for a 405 GiB model on four NVIDIA H200 GPUs.',
    fact: '1,168.9 tokens/s peak',
    body: [
      'GLM-5.2 (W4A16) is served with vLLM behind authenticated, OpenAI-compatible endpoints, using tensor and expert parallelism, an FP8 KV cache and speculative decoding.',
      'Loopback origins are protected, Prometheus monitors the service, and recovery tooling brings it back after a failure.',
      'Load tests confirmed exact retrieval at 215K tokens and a clean peak of 1,168.9 completion tokens per second, and set separate caps for fast and reasoning traffic.',
    ],
    steps: [
      { label: 'Client', detail: 'OpenAI-compatible' },
      { label: 'Auth', detail: 'private endpoint' },
      { label: 'vLLM', detail: 'tensor, expert parallel' },
      { label: 'GLM-5.2', detail: 'W4A16, FP8 KV cache' },
      { label: '4× H200' },
    ],
    stats: [
      { value: '405 GiB', label: 'model weights' },
      { value: '215K', label: 'tokens, exact retrieval' },
      { value: '1,168.9', label: 'completion tokens/s at peak' },
    ],
    stack: ['Python', 'vLLM', 'NVIDIA H200', 'Docker', 'Prometheus', 'Tailscale', 'Open WebUI'],
    links: [],
  },
  {
    id: 'catalog-search',
    title: 'Jewelry catalog search',
    summary: 'Semantic search and RAG over a 2-million-product jewelry catalog, for staff and for customers.',
    fact: '2 million products',
    body: [
      'Batch indexing and a daily incremental sync keep four stores in step: product data in PostgreSQL, images in S3, OpenAI embeddings, and vectors in Pinecone.',
      'A search combines semantic retrieval with metadata filters, hydrates the ranked results from the database, and answers with text and product images.',
    ],
    steps: [
      { label: 'Catalog', detail: 'PostgreSQL, S3' },
      { label: 'Embed', detail: 'batch, daily sync' },
      { label: 'Pinecone' },
      { label: 'Retrieve', detail: 'with filters' },
      { label: 'Hydrate', detail: 'ranked, from DB' },
      { label: 'Answer', detail: 'text and images' },
    ],
    stack: ['Workflow automation', 'OpenAI API', 'Pinecone', 'Supabase/PostgreSQL', 'AWS S3'],
    links: [],
  },
  {
    id: 'loomai',
    title: 'LoomAI',
    summary: 'A mobile app that runs image-generation jobs across commercial and open-source AI providers.',
    fact: 'React Native, Supabase',
    body: [
      'Generation jobs run asynchronously across several providers, and the app follows them through Supabase Realtime.',
      'Supabase handles authentication, row-level security, private storage and consent records. Credits are reserved before a job starts and refunded exactly once if it fails, and every result keeps its revisions.',
    ],
    steps: [
      { label: 'Request', detail: 'Expo app' },
      { label: 'Reserve credits' },
      { label: 'Provider job', detail: 'async' },
      { label: 'Realtime update' },
      { label: 'Result', detail: 'or refund' },
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase/PostgreSQL', 'Realtime', 'Webhooks'],
    links: [],
  },
  {
    id: 'rag-eval',
    title: 'RAG chatbot and evaluation',
    summary: 'A FastAPI retrieval service over Pinecone, with tests for the ways it can fail.',
    fact: 'OpenAI and Gemini',
    body: [
      'Documents are ingested and indexed in Pinecone. For each question the service retrieves the closest passages and writes the answer with OpenAI or Gemini.',
      'Integration tests cover webhook triggers, API endpoints, retrieval behaviour, LLM responses, provider failures and asynchronous requests.',
    ],
    steps: [
      { label: 'Documents' },
      { label: 'Ingest' },
      { label: 'Pinecone' },
      { label: 'Retrieve' },
      { label: 'Generate', detail: 'OpenAI or Gemini' },
    ],
    stack: ['Python', 'FastAPI', 'LangChain', 'Pinecone', 'OpenAI API', 'Gemini', 'pytest'],
    links: [],
  },
  {
    id: 'buztle',
    title: 'Buztle',
    summary: 'An event platform built on a versioned API contract, with ownership rules the database enforces.',
    fact: 'Next.js 16, NestJS',
    body: [
      'The Next.js 16 frontend and the NestJS backend share a versioned OpenAPI contract. The backend is split into domain modules over pooled Supabase PostgreSQL, with Prisma migrations.',
      'Clerk bearer tokens are verified on every request, identity syncs when a request needs it, and role and ownership guards live in the database. Unit, integration and end-to-end tests cover both sides.',
    ],
    steps: [
      { label: 'Next.js 16' },
      { label: 'OpenAPI', detail: 'versioned contract' },
      { label: 'Verify token', detail: 'Clerk' },
      { label: 'NestJS', detail: 'domain modules' },
      { label: 'Guards', detail: 'role, ownership' },
      { label: 'PostgreSQL', detail: 'Prisma' },
    ],
    stack: ['TypeScript', 'Next.js', 'NestJS', 'OpenAPI', 'Prisma', 'PostgreSQL', 'Clerk', 'Jest'],
    links: [],
  },
];

// Older work with public code, listed without a write-up.
export const earlier = [
  { title: 'Facial emotion detection', note: 'Keras CNN on FER-2013, live webcam', href: 'https://github.com/Jaykings123/Facial-Emotion-Detection-With-CNN' },
  { title: 'Stable Diffusion app', note: 'Streamlit, Diffusers, MPS or CUDA', href: 'https://github.com/Jaykings123/stable-diffusion' },
];

export const paper = {
  id: 'docmatchnet',
  title: 'DocMatchNet-JEPA: Joint Embedding Predictive Architecture for context-aware doctor–patient matching',
  kind: 'Paper, independent research',
  body: [
    'Health platforms usually rank doctors for a patient with fixed-weight scores. I tried a different target: the model predicts the embedding of an ideal doctor for the case, and learned gates reweight clinical, track-record, logistics and trust features depending on whether the case is routine, complex, rare or an emergency.',
    'On a synthetic benchmark of 500 doctors, 15,000 cases and 42 specialties it reaches 0.568 NDCG@5. A plain MLP that predicts scores reaches 0.972, so on ranking accuracy this approach loses. The gate activations do shift with case type (Kruskal–Wallis, p < 0.001), with emergencies weighting clinical expertise and logistics highest.',
    'Built in PyTorch on a single T4 GPU, with all-MiniLM-L6-v2 embeddings, a bi-directional InfoNCE loss and two-stage training.',
  ],
  // Table II of the paper: NDCG@5 on the test split, mean of three seeds.
  results: [
    { method: 'Simple MLP', value: 0.972 },
    { method: 'Neural ranker', value: 0.967 },
    { method: 'DIN', value: 0.954 },
    { method: 'DocMatchNet, original', value: 0.921 },
    { method: 'Rule-based MCDA', value: 0.89 },
    { method: 'DocMatchNet-JEPA', value: 0.568, own: true },
    { method: 'JEPA without gates', value: 0.478 },
  ],
  links: [
    { label: 'Read the paper', note: 'PDF, 6 pages', href: '/files/docmatchnet_jepa.pdf' },
    { label: 'Code on GitHub', href: 'https://github.com/Jaykings123/DocMatchNet-Research/tree/Train_branch-2' },
  ],
};

export const essay = {
  id: 'unseen-hands',
  title: 'Unseen Hands: how artificial neural architectures influence human emotions and decision-making',
  kind: 'Review paper',
  body: 'A review that connects dual-process theory, the somatic marker hypothesis and appraisal-tendency theory to the way transformers, GANs and reinforcement-learning agents shape what people feel and decide.',
  link: { label: 'Read the review', note: 'PDF, 12 pages', href: '/files/AIs_Influence_On_Human_Cognition.pdf' },
};

export const experience = [
  {
    id: 'pucho',
    org: 'Pucho.ai',
    role: 'AI/ML and automation engineer',
    start: { iso: '2026-03', label: 'Mar 2026' },
    end: { label: 'present' },
    points: [
      'Designed a natural-language-to-data pipeline that writes structured query plans, applies deterministic guards and compiles read-only PostgreSQL. It matched 158 of 158 comparable audited business results.',
      'Deployed a 405 GiB GLM-5.2 W4A16 model on four NVIDIA H200 GPUs with vLLM, tensor and expert parallelism, an FP8 KV cache and speculative decoding.',
      'Built evaluation and load-test harnesses for 32K to 220K-token contexts. They validated 96 of 96 concurrent gateway streams and 192 of 192 clean API bursts, which set the admission limits.',
      'Designed semantic-search workflows for a 2-million-product jewelry catalog with OpenAI embeddings, Pinecone, Supabase/PostgreSQL and S3.',
    ],
  },
  {
    id: 'intelivita',
    org: 'Intelivita',
    role: 'AI/ML intern',
    start: { iso: '2026-01', label: 'Jan 2026' },
    end: { iso: '2026-03', label: 'Mar 2026' },
    points: [
      'Developed and deployed Python ML services for business applications with scikit-learn and REST APIs.',
      'Built reproducible pipelines for feature engineering, training, evaluation, model versioning and failure analysis, and worked with the engineering teams to bring predictions into client workflows.',
    ],
  },
  {
    id: 'suvidha',
    org: 'Suvidha Foundation',
    role: 'AI/ML research intern',
    start: { iso: '2025-07', label: 'Jul 2025' },
    end: { iso: '2025-08', label: 'Aug 2025' },
    points: [
      'Implemented more than ten NLP models, including PRIMERA, BART, PEGASUS, T5 and Longformer, for multi-document summarization.',
      'Fine-tuned TG-MultiSum and Absformer, wrote comparative ROUGE-1, ROUGE-2 and ROUGE-L reports, and built reproducible GPU and TPU experiment pipelines with versioned configurations.',
    ],
  },
  {
    id: 'ldce',
    org: 'LD College of Engineering',
    role: 'B.E., Artificial Intelligence and Machine Learning',
    start: { iso: '2022-08', label: 'Aug 2022' },
    end: { iso: '2026-05', label: 'May 2026' },
    points: ['CGPA 8.35 out of 10. Coursework in deep learning, neural networks, computer vision, databases, and data structures and algorithms.'],
  },
];

export const toolkit = [
  { group: 'Languages', items: ['Python', 'SQL', 'TypeScript', 'Java'] },
  { group: 'Agents and LLMs', items: ['LangGraph', 'LangChain', 'RAG', 'Prompt engineering', 'Structured outputs', 'Tool-oriented workflows', 'Guardrails', 'OpenAI, Gemini and Claude APIs'] },
  { group: 'Backend and data', items: ['FastAPI', 'Flask', 'REST and OpenAI-compatible APIs', 'PostgreSQL', 'Supabase', 'Pinecone', 'SSE', 'Webhooks', 'Async Python'] },
  { group: 'Model systems', items: ['PyTorch', 'Hugging Face Transformers', 'PEFT/LoRA', 'vLLM', 'llama.cpp', 'GGUF quantization', 'Tensor and expert parallelism', 'FP8 KV cache'] },
  { group: 'Platform and quality', items: ['Docker', 'Prometheus', 'pytest', 'GitHub Actions', 'CI/CD', 'Git', 'Tailscale', 'Google Cloud', 'AWS'] },
];

export const courses = [
  { title: 'Complete Data Science, ML, Deep Learning and NLP Bootcamp', by: 'Udemy, 99 hours', year: '2026', href: 'https://ude.my/UC-409a5c3d-4d17-410c-ba19-f66f935fa1b1' },
  { title: 'Deep Learning Specialization', by: 'DeepLearning.AI', year: '2024' },
  { title: 'Advanced Learning Algorithms', by: 'Andrew Ng', year: '2024' },
  { title: 'Artificial Intelligence with Python', by: 'Microsoft', year: '2023' },
];
