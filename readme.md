# Genkit RAG Workshop - README

## Overview

This project demonstrates how to build a **Retrieval-Augmented Generation (RAG)** application using **Firebase Genkit** and **Google Gemini**.

Instead of allowing an AI model to answer entirely from its pre-trained knowledge, the application first retrieves relevant information from a knowledge base and then instructs Gemini to answer using only that retrieved information. This produces more reliable, grounded, and fact-based responses.

---

# Table of Contents

1. What is Genkit?
2. Core Concepts
3. Project Setup
4. Initializing Genkit
5. Building the Knowledge Base
6. Creating the Retriever
7. Understanding Flows
8. Input and Output Schemas
9. Prompt Engineering
10. Calling Gemini
11. Returning Results
12. Running the Project
13. Genkit Developer UI
14. Troubleshooting
15. Complete Workflow

---

# 1. What is Genkit?

Genkit is an AI application framework developed by Firebase.

Instead of manually writing API requests, parsing responses, validating outputs, logging, debugging, and managing workflows, Genkit provides these capabilities out of the box.

Think of it like Express.js for backend development or React for frontend development—but designed specifically for AI applications.

Genkit helps developers build AI applications that are:

- Modular
- Type-safe
- Easy to debug
- Observable
- Production-ready

---

# 2. Core Concepts

The workshop is based on three major concepts.

## 2.1 Type-Safe Flows

Large Language Models (LLMs) generate text.

Without validation, the AI might return data in inconsistent formats.

Example:

```
John is 25 years old.
```

or

```
Employee:
Name: John
Age: 25
```

or

```json
{
  "name":"John",
  "age":25
}
```

Such inconsistencies make application development difficult.

Genkit solves this problem using **Zod Schemas**.

Example:

```ts
outputSchema: z.object({
    answer: z.string(),
    grounded: z.boolean()
})
```

Now every response must follow the defined structure.

Benefits:

- Predictable outputs
- Runtime validation
- Better developer experience
- Fewer application errors

---

## 2.2 End-to-End Observability

Observability means being able to inspect everything happening during AI execution.

Genkit automatically records:

- User input
- Prompt
- Retrieved context
- Gemini response
- Execution time
- Errors
- Token usage
- Execution traces

These traces can be viewed in the Genkit Developer UI.

Benefits:

- Easier debugging
- Performance monitoring
- Better prompt engineering
- Production diagnostics

---

## 2.3 Retrieval-Augmented Generation (RAG)

Instead of relying entirely on Gemini's internal knowledge, RAG first retrieves relevant documents.

Workflow:

```
User Question

↓

Search Knowledge Base

↓

Retrieve Relevant Documents

↓

Attach Context

↓

Gemini

↓

Grounded Response
```

Advantages:

- Reduced hallucinations
- More factual answers
- Domain-specific knowledge
- No model fine-tuning required

---

# 3. Project Setup

Initialize a Node.js project.

```bash
npm init -y
```

Enable ES Modules.

```bash
npm pkg set type="module"
```

Install Genkit.

```bash
npm install genkit @genkit-ai/google-genai
```

Install development dependencies.

```bash
npm install -D genkit-cli typescript tsx
```

Initialize TypeScript.

```bash
npx tsc --init
```

Set your Gemini API key.

Windows PowerShell:

```powershell
$env:GEMINI_API_KEY="YOUR_API_KEY"
```

---

# 4. Initializing Genkit

Import the required packages.

```ts
import { genkit, z } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";
```

Initialize Genkit.

```ts
const ai = genkit({
    plugins:[googleAI()]
});
```

The `googleAI()` plugin enables communication with Google's Gemini models.

---

# 5. Building the Knowledge Base

The workshop stores data inside an in-memory array.

```ts
const HACKATHON_DATA = [
    ...
];
```

Each document contains:

- id
- topic
- content

Example:

```
Topic:
Team Size

Content:
Teams must contain exactly 2-4 members.
```

Another document contains prize information.

Another contains the timeline.

Another contains intellectual property rules.

In a real application this information would come from:

- PDFs
- SQL databases
- NoSQL databases
- Vector databases
- Enterprise documents

For learning purposes, the workshop uses a simple JavaScript array.

---

# 6. Creating the Retriever

The retriever searches the knowledge base.

Function:

```ts
localRetriever(question)
```

Process:

```
User Question

↓

Convert to lowercase

↓

Compare against every document

↓

Find matching topics/content

↓

Return matching documents
```

Example:

Question:

```
What is the first prize?
```

Retriever returns:

```
Prize Document
```

Only the relevant context is forwarded to Gemini.

---

# 7. Understanding Flows

A Flow is Genkit's way of defining reusable AI workflows.

Instead of writing:

```ts
generate(...)
```

everywhere, we define:

```ts
hackathonRagFlow()
```

A Flow contains:

- Input
- Business logic
- AI calls
- Output

Everything stays organized inside a single reusable unit.

---

# 8. Input Schema

The input schema defines what users are allowed to send.

Example:

```ts
inputSchema: z.object({
    question:z.string()
})
```

Only a string named `question` is accepted.

Benefits:

- Validation
- Better documentation
- Runtime safety

---

# 9. Output Schema

The output schema defines what the Flow returns.

Example:

```ts
{
    answer,
    contextUsed,
    grounded
}
```

Meaning:

### answer

The final response from Gemini.

### contextUsed

The retrieved document topics used to answer the question.

### grounded

A boolean indicating whether supporting context was found.

Example:

```json
{
  "answer":"First prize is ₹15 lakh.",
  "contextUsed":["prizes"],
  "grounded":true
}
```

---

# 10. Prompt Engineering

The Flow constructs two prompts.

## System Prompt

The system prompt defines the AI's behavior.

Example:

```
You are the official assistant.

Use ONLY the provided context.

If the answer is unavailable,
say you do not know.

Never hallucinate.
```

This prevents Gemini from inventing information.

---

## User Prompt

The user prompt contains:

- Retrieved context
- User question

Example:

```
Context

First prize is ₹15 lakh.

Question

What is the first prize?
```

Both prompts are sent together to Gemini.

---

# 11. Calling Gemini

Gemini is called using:

```ts
ai.generate(...)
```

Parameters include:

- Model
- Temperature
- System prompt
- User prompt

The workshop uses:

```ts
temperature:0.1
```

A low temperature produces:

- Less creativity
- More deterministic outputs
- Better factual responses

---

# 12. Returning Results

After Gemini responds, the Flow returns:

```ts
{
    answer,
    contextUsed,
    grounded
}
```

Example:

```json
{
    "answer":"HackFest starts on January 24 at 10 AM.",
    "contextUsed":["timeline"],
    "grounded":true
}
```

Applications can use this structured data directly.

---

# 13. Running the Project

Start the application using:

```bash
npx genkit start -- npx tsx src/index.ts
```

This launches:

- Your application
- Genkit Developer UI

---

# 14. Genkit Developer UI

Open:

```
http://localhost:4000
```

The dashboard allows you to:

- Run Flows
- View prompts
- Inspect responses
- Measure latency
- View retrieved context
- Inspect execution traces

This greatly simplifies debugging AI applications.

---

# 15. Troubleshooting

## Error

```
npm error could not determine executable
```

Cause:

Missing CLI dependencies.

Solution:

Install:

```bash
npm install -D genkit-cli tsx typescript
```

---

## Error

Developer UI shows no flows.

Cause:

Your application is not connected to the Genkit server.

Solution:

Restart using:

```bash
npx genkit start -- npx tsx src/index.ts
```

---

## Error

```
API_KEY_INVALID
```

Cause:

Gemini API key has not been configured.

Solution:

Set the environment variable.

PowerShell:

```powershell
$env:GEMINI_API_KEY="YOUR_API_KEY"
```

---

# Complete Workflow

The complete RAG pipeline is:

```
User
 │
 ▼
Genkit Flow
 │
 ▼
Retriever
 │
 ▼
Knowledge Base
 │
 ▼
Relevant Documents
 │
 ▼
Build Prompt
 │
 ▼
Gemini
 │
 ▼
Structured Output
 │
 ▼
Application
```

---

# Summary

This workshop demonstrates how to build a production-style RAG application using Firebase Genkit.

The application:

- Retrieves relevant information from a knowledge base.
- Uses Zod schemas for type-safe inputs and outputs.
- Constructs grounded prompts.
- Calls Gemini with retrieved context.
- Returns structured responses.
- Provides execution traces through the Genkit Developer UI.
- Helps developers build reliable, observable, and maintainable AI applications.