# 🛠️ Building the HackFest AI Assistant using Firebase Genkit

In this section, we will build our HackFest AI Assistant step by step using Firebase Genkit and Gemini.

By the end of this guide, you will have a fully functional Retrieval-Augmented Generation (RAG) application that answers HackFest-related questions using a local knowledge base.

---

# Step 1 – Create the Project

## 🎯 Objective

Create a new Node.js project for our Genkit application.

## Run the following commands

```bash
mkdir hackathon-ai

cd hackathon-ai

npm init -y

npm pkg set type="module"
```

## Expected Folder Structure

```
hackathon-ai/

package.json
```

---

# Step 2 – Install Dependencies

## 🎯 Objective

Install Firebase Genkit, the Google AI plugin, and TypeScript tooling.

## Install Runtime Dependencies

```bash
npm install genkit @genkit-ai/google-genai
```

## Install Development Dependencies

```bash
npm install -D genkit-cli tsx typescript
```

## Initialize TypeScript

```bash
npx tsc --init
```

---

# Step 3 – Configure the Gemini API Key

## 🎯 Objective

Allow Genkit to authenticate with Gemini.

### Windows PowerShell

```powershell
$env:GEMINI_API_KEY="YOUR_API_KEY"
```

### Linux/macOS

```bash
export GEMINI_API_KEY="YOUR_API_KEY"
```

---

# Step 4 – Create the Project Structure

Create the following folder and file.

```
hackathon-ai/

src/
    index.ts

package.json
tsconfig.json
```

---

# Step 5 – Initialize Firebase Genkit

## 🎯 Objective

Initialize Genkit and register the Google AI plugin.

Open **src/index.ts**

Paste the following code.

```ts
import { genkit, z } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

const ai = genkit({
    plugins: [googleAI()]
});
```

---

## What did we do?

We created a Genkit instance.

```
Genkit

↓

Google AI Plugin

↓

Gemini API

↓

Gemini Model
```

Now our application can communicate with Gemini.

---

# Step 6 – Build the Knowledge Base

## 🎯 Objective

Create a simple in-memory knowledge base.

Paste the following code below the Genkit initialization.

```ts
const HACKATHON_DATA = [
    {
        id: "doc1",
        topic: "team size",
        content:
            "Teams must consist of exactly 2 to 4 members. Solo participation is not allowed."
    },
    {
        id: "doc2",
        topic: "prizes",
        content:
            "The grand prize is INR 15,00,000. Second prize is INR 75,000 and third prize is INR 50,000."
    },
    {
        id: "doc3",
        topic: "timeline",
        content:
            "HackFest starts on January 24th at 10:00 AM and runs continuously for 48 hours."
    },
    {
        id: "doc4",
        topic: "venue",
        content:
            "HackFest will be held at the Bhubaneswar IT Park Exhibition Center."
    },
    {
        id: "doc5",
        topic: "intellectual property",
        content:
            "All projects remain the intellectual property of the participating team."
    }
];
```

---

## What did we do?

Instead of storing information inside a database, we created a local knowledge base.

Later, this can be replaced with:

- Firestore
- Vertex AI Search
- Pinecone
- ChromaDB
- PostgreSQL

---

# Step 7 – Build the Retriever

## 🎯 Objective

Search the knowledge base for relevant documents.

Paste the following function.

```ts
function localRetriever(query: string) {

    const normalizedQuery = query.toLowerCase();

    return HACKATHON_DATA.filter(doc =>

        normalizedQuery.includes(doc.topic) ||

        doc.content
            .toLowerCase()
            .split(" ")
            .some(word =>
                normalizedQuery.includes(word) &&
                word.length > 4
            )

    );

}
```

---

## How it works

```
User Question

↓

Search Knowledge Base

↓

Matching Documents

↓

Return Context
```

---

# Step 8 – Define the Genkit Flow

## 🎯 Objective

Create a reusable AI workflow.

Paste the following code.

```ts
export const hackathonRagFlow = ai.defineFlow(
    {
        name: "hackathonRagFlow",

        inputSchema: z.object({
            question: z.string()
        }),

        outputSchema: z.object({
            answer: z.string(),
            contextUsed: z.array(z.string()),
            grounded: z.boolean()
        })
    },

    async ({ question }) => {

    }
);
```

---

## What is a Flow?

A Flow is Genkit's reusable execution pipeline.

```
User Question

↓

Retrieve Context

↓

Build Prompt

↓

Call Gemini

↓

Return Output
```

---

# Step 9 – Retrieve Context

Inside the Flow, paste:

```ts
const matchedDocs = localRetriever(question);

const contextStrings = matchedDocs.map(doc => doc.content);
```

---

## What happens?

The retriever searches our knowledge base and returns only relevant documents.

---

# Step 10 – Create the Prompt

Paste the following code.

```ts
const systemPrompt = `
You are the official HackFest Assistant.

Answer ONLY using the supplied context.

Never hallucinate.

If the answer is unavailable,
say you don't know.
`;

const userPrompt = `
Context:

${contextStrings.join("\n")}

Question:

${question}
`;
```

---

## Why two prompts?

### System Prompt

Defines the AI's behaviour.

### User Prompt

Contains:

- Retrieved Context
- User Question

---

# Step 11 – Call Gemini

Paste the following code.

```ts
const response = await ai.generate({

    model: googleAI.model("gemini-2.5-flash"),

    system: systemPrompt,

    prompt: userPrompt,

    config: {
        temperature: 0.1
    }

});
```

---

## Why Temperature = 0.1?

A low temperature produces:

- More factual answers
- Less creativity
- Better RAG performance

---

# Step 12 – Return the Result

Paste:

```ts
return {

    answer: response.text,

    contextUsed:
        matchedDocs.map(doc => doc.topic),

    grounded:
        matchedDocs.length > 0

};
```

---

## What does the Flow return?

```json
{
    "answer": "The first prize is INR 15,00,000.",
    "contextUsed": [
        "prizes"
    ],
    "grounded": true
}
```

---

# Step 13 – Run the Application

Start the Genkit development server.

```bash
npx genkit start -- npx tsx src/index.ts
```

---

# Step 14 – Open the Developer UI

Open your browser.

```
http://localhost:4000
```

---

# Step 15 – Test the Flow

Run the Flow using the following input.

```json
{
    "question": "What is the first prize?"
}
```

---

## Expected Output

```json
{
    "answer": "The grand prize is INR 15,00,000.",
    "contextUsed": [
        "prizes"
    ],
    "grounded": true
}
```

---

# Step 16 – Experiment

Try asking:

```
Can I participate alone?
```

```
Where is the venue?
```

```
Who owns the project?
```

```
When does HackFest start?
```

```
What is the second prize?
```

---

# Step 17 – Observe the Execution

Inside the Genkit Developer UI, inspect:

- Flow Execution
- Retrieved Documents
- Generated Prompt
- Gemini Response
- Token Usage
- Latency
- Output

Observe how Genkit shows every stage of the execution.

---

# 🎉 Congratulations!

You have successfully built a Retrieval-Augmented Generation (RAG) application using Firebase Genkit.

## What you learned

✅ Initialize Firebase Genkit

✅ Connect to Gemini

✅ Build a local knowledge base

✅ Retrieve relevant documents

✅ Construct prompts dynamically

✅ Create reusable Genkit Flows

✅ Generate grounded AI responses

✅ Debug and inspect execution using the Genkit Developer UI

---

# Next Steps

You can extend this project by replacing the local knowledge base with:

- Firestore
- Cloud SQL
- Vertex AI Search
- Pinecone
- ChromaDB

You can also build a frontend using React or deploy the application to Cloud Run or Firebase App Hosting.