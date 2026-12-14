# Smart AI Interview Preparation Platform

An AI-powered interview preparation platform that helps candidates practice technical interviews, receive personalized feedback, and improve their interview performance. The platform combines Generative AI, Retrieval-Augmented Generation (RAG), and resume-based personalization to create a smarter interview preparation experience.

## 🚀 Key Features

- **AI-Powered Mock Interviews:** Generate interview questions based on the selected job role, technology, and experience level.
- **Personalized Interview Preparation:** Customize interview sessions according to the candidate's profile and requirements.
- **AI-Based Answer Evaluation:** Analyze candidate responses and generate detailed feedback.
- **Adaptive Follow-Up Questions:** Support more personalized interview practice through AI-generated questions.
- **Resume Parsing:** Upload PDF resumes and extract relevant candidate information.
- **Resume-Based RAG:** Process resume content into chunks, generate embeddings, and retrieve relevant information to personalize interview questions.
- **Voice-Based Answer Input:** Capture spoken responses and transcribe them for evaluation.
- **Performance Reports:** Review feedback, strengths, weaknesses, and suggestions for improvement.
- **Interview History:** Access previously completed interview sessions and their feedback.
- **Secure Authentication:** Manage user authentication using Clerk.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, Tailwind CSS |
| Backend | Next.js API Routes, Node.js |
| AI Integration | Google Gemini API |
| AI Architecture | RAG, Embeddings, Vector Similarity Retrieval |
| Database | PostgreSQL (Neon) |
| ORM | Drizzle ORM |
| Authentication | Clerk |
| Resume Processing | PDF Parsing |
| Voice Input | Speech Recognition and Transcription |
| Version Control | Git, GitHub |

## 🧠 Resume-Based RAG Pipeline

The platform uses Retrieval-Augmented Generation to make interview preparation more personalized.

1. **Resume Upload:** The candidate uploads their resume in PDF format.
2. **Text Extraction:** Extract relevant textual information from the uploaded PDF.
3. **Text Chunking:** Divide the extracted content into smaller, meaningful chunks.
4. **Embedding Generation:** Convert text chunks into numerical vector representations.
5. **Information Retrieval:** Retrieve relevant resume information based on the interview context.
6. **Context-Aware Generation:** Provide the retrieved information to the AI model to generate personalized interview questions.

### RAG Workflow

```text
       Candidate Resume (PDF)
                 |
                 v
          PDF Text Extraction
                 |
                 v
             Chunking
                 |
                 v
         Embedding Generation
                 |
                 v
          Resume Information
                 |
                 v
       Relevant Context Retrieval
                 |
                 v
        Gemini AI Integration
                 |
                 v
     Personalized Interview Questions
```

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### Prerequisites

- Node.js
- npm
- PostgreSQL database (Neon or another compatible PostgreSQL instance)
- Google Gemini API key
- Clerk account and API credentials

### 1. Clone the repository

```bash
git clone https://github.com/Pra1221/Smart-AI-Interview-Preparation-Platform.git
```

### 2. Navigate to the project directory

```bash
cd Smart-AI-Interview-Preparation-Platform
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and configure the credentials required by the application.

Add your database connection string, Gemini API credentials, and Clerk authentication credentials using the environment variable names expected by the application.

**Important:** Never commit your actual API keys, database credentials, or other secrets to GitHub.

### 5. Configure the database

Run the database schema migration/push command:

```bash
npm run db:push
```

### 6. Start the development server

```bash
npm run dev
```

### 7. Open the application

Visit:

```text
http://localhost:3000
```

## 📁 Project Structure

```text
Smart-AI-Interview-Preparation-Platform/
│
├── app/
│   ├── api/
│   │   ├── interviews/
│   │   ├── resume/
│   │   └── transcribe/
│   │
│   ├── dashboard/
│   └── ...
│
├── components/
│
├── lib/
│
├── public/
│
├── utils/
│   ├── embedding.js
│   ├── pdfParser.js
│   ├── resumeChunker.js
│   ├── resumeProfilePrompt.js
│   └── resumeRetriever.js
│
├── drizzle.config.js
├── package.json
├── .env
└── README.md
```

## 🔮 Future Enhancements

- Real-time AI interview conversations.
- Advanced candidate performance analytics.
- Support for additional document formats.
- More sophisticated adaptive questioning.
- Expanded interview categories and technical assessments.

## 👨‍💻 Author

**Prachi**

GitHub: [@Pra1221](https://github.com/Pra1221)

---

⭐ If you find this project interesting, consider giving the repository a star!

