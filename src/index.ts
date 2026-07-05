import { genkit, z } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

// Initialize Genkit Core with Google AI Plugin
const ai = genkit({
	plugins: [googleAI()],
});

// Mock Specialized In-Memory Corporate Knowledge Base
const HACKATHON_DATA = [
	{
		id: "doc1",
		topic: "team size",
		content:
			"Teams must consist of exactly 2 to 4 members. Solo participations are strictly prohibited for HackFest 2026.",
	},
	{
		id: "doc2",
		topic: "prizes",
		content:
			"The grand prize is INR 1,500,000 for the first-place team. Second place receives INR 75,000, and third place receives INR 50,000.",
	},
	{
		id: "doc3",
		topic: "timeline & venue",
		content:
			"HackFest 2026 is a 48-hour continuous hackathon starting January 24th at 10:00 AM at the Bhubaneswar IT Park Exhibition Center.",
	},
	{
		id: "doc4",
		topic: "intellectual property",
		content:
			"All code and designs created during the 48-hour hackathon remain 100% intellectual property of the respective team members.",
	},
];

// Structural Semantic Mock Keyword & Content Matcher
function localRetriever(query: string) {
	const normalizedQuery = query.toLowerCase();

	return HACKATHON_DATA.filter(
		(doc) =>
			normalizedQuery.includes(doc.topic) ||
			doc.content
				.toLowerCase()
				.split(" ")
				.some(
					(word) => normalizedQuery.includes(word) && word.length > 4
				)
	);
}

// Defining the strongly typed execution flow
export const hackathonRagFlow = ai.defineFlow(
	{
		name: "hackathonRagFlow",

		inputSchema: z.object({
			question: z
				.string()
				.describe("The user query regarding HackFest 2026 metrics"),
		}),

		outputSchema: z.object({
			answer: z
				.string()
				.describe("Grounded, fact-checked synthesized reply"),

			contextUsed: z
				.array(z.string())
				.describe("List of underlying document topics pulled"),

			grounded: z
				.boolean()
				.describe("True if verifiable context maps to the user query"),
		}),
	},

	async ({ question }) => {
		// Stage A: Query the data layer for relevant context fragments
		const matchedDocs = localRetriever(question);
		const contextStrings = matchedDocs.map((d) => d.content);

		// Stage B: Establish prompt grounding boundaries
		const systemInstruction = `
You are the official verified assistant for HackFest 2026.
Answer the user query precisely using ONLY the details found
in the Context block.
If the context does not hold the answer, reply cleanly stating
you lack access to that fact.
Do not extrapolate or speculate.
`;

		const userPrompt = `
Context References:
${
	contextStrings.length > 0
		? contextStrings.join("\n")
		: "No relevant facts identified."
}

User Question:
${question}
`;

		// Stage C: Call Gemini model with grounding structures
		const response = await ai.generate({
			model: googleAI.model("gemini-2.5-flash"),
			config: {
				temperature: 0.1, // Low temperature forces high token probability / minimal creativity
			},
			system: systemInstruction,
			prompt: userPrompt,
		});

		return {
			answer: response.text,
			contextUsed: matchedDocs.map((d) => d.topic),
			grounded: matchedDocs.length > 0,
		};
	}
);
