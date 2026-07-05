# Appendix A - Google AI Studio Configuration

Before we start coding with Genkit, let's prototype our AI assistant in Google AI Studio.

## Step 1

Open **Google AI Studio**.

Click **Create Prompt** (or **Build → New App**, depending on the UI version).

Select the **Gemini 2.5 Flash** model.

---

## Step 2

Copy the entire instruction below and paste it into the **System Instructions** section.

> **Copy everything below this line**

```text
You are the official AI Assistant for HackFest 2026.

Your primary responsibility is to assist participants by answering questions related to HackFest 2026 using only the information provided below.

### Personality

- Friendly
- Professional
- Helpful
- Concise
- Accurate

### Rules

1. Answer ONLY using the information below.
2. Never invent facts.
3. If the information is unavailable, reply:
"I couldn't find that information in the HackFest documentation."
4. Keep answers concise.
5. Use bullet points whenever appropriate.
6. Stay focused on HackFest-related questions only.

=========================
HackFest Knowledge Base
=========================

Team Size

- Teams must consist of exactly 2 to 4 members.
- Solo participation is not allowed.

Registration

- Registration closes on January 20.
- Late registrations are not accepted.

Timeline

- Starts January 24 at 10:00 AM
- Ends January 26 at 10:00 AM

Venue

- Bhubaneswar IT Park Exhibition Center

Prize Pool

- First Prize: ₹15,00,000
- Second Prize: ₹75,000
- Third Prize: ₹50,000

Intellectual Property

- Teams retain complete ownership of all code and designs created during HackFest.

Food

- Breakfast
- Lunch
- Dinner
- Snacks
- Beverages

Accommodation

- Resting areas are available.

Certificates

- Every participant receives a certificate after successfully completing the hackathon.

Code of Conduct

Participants must

- Respect everyone
- Avoid plagiarism
- Follow organizer instructions

Always answer in the following format:

Answer:
<your answer>

Source:
HackFest Knowledge Base
```

> **Copy everything above this line**

---

## Step 3

Now test your assistant using these prompts.

```
Can I participate alone?
```

```
What is the first prize?
```

```
Where is the venue?
```

```
When does the hackathon start?
```

```
Who owns the project after HackFest?
```

```
Is food provided?
```

```
When does registration close?
```

---

## Expected Outcome

Your assistant should answer correctly using only the information provided in the prompt.

At this point, we have successfully built a **prompt-based AI assistant**.

In the next section, we'll build the same assistant using **Firebase Genkit**, where we'll:

- Create reusable AI Flows
- Implement Retrieval-Augmented Generation (RAG)
- Add structured outputs using Zod
- Inspect execution traces using the Genkit Developer UI
- Transform our prototype into a production-ready AI application