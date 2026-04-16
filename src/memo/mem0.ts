import { OpenRouter } from "@openrouter/sdk";
import { QdrantClient } from "@qdrant/js-client-rest";
import dotenv from "dotenv";
import neo4j from "neo4j-driver";

dotenv.config();

const neopassword="5g7HZpazMaZFzb1gl0YeffWz8EwFRR6-oZs4sLK-ntc"
const neouser = "516c7536"
const neouri="neo4j+s://516c7536.databases.neo4j.io"
const driver = neo4j.driver(
 neouri,
  neo4j.auth.basic(
    neouser,
    neopassword
  )
);
/* ----------------------------- CONFIG ----------------------------- */

const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

const qdrant = new QdrantClient({
  url: "http://localhost:6333",
  checkCompatibility: false,
});

const COLLECTION = "chat-memory";
const EMBEDDING_MODEL = "nvidia/llama-nemotron-embed-vl-1b-v2:free";

/* ------------------------- EMBEDDING HELPER ------------------------ */

async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch("https://openrouter.ai/api/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
    }),
  });

  const data = await res.json();

  if (!data?.data?.[0]?.embedding) {
    throw new Error(
      `Embedding failed:\n${JSON.stringify(data, null, 2)}`
    );
  }

  return data.data[0].embedding;
}

/* ---------------------- QDRANT INITIALIZATION ---------------------- */

async function ensureCollection() {
  const testVector = await getEmbedding("test");

  const dim = testVector.length;

  const exists = await qdrant.collectionExists(COLLECTION);

  if (!exists.exists) {
    await qdrant.createCollection(COLLECTION, {
      vectors: {
        size: dim,
        distance: "Cosine",
      },
    });

    console.log(`Created collection with dim=${dim}`);
  }
}

/* -------------------------- MEMORY SEARCH -------------------------- */

async function searchMemory(userId: string, query: string) {
  const embedding = await getEmbedding(query);

  const results = await qdrant.search(COLLECTION, {
    vector: embedding,
    limit: 5,
    filter: {
      must: [
        {
          key: "userId",
          match: { value: userId },
        },
      ],
    },
  });

  return results.map((r) => r.payload?.text as string);
}

/* --------------------------- SAVE GRAPH MEMORY --------------------------- */
async function extractTriples(userId: string, text: string) {
  const completion = await openrouter.chat.send({
    chatRequest: {
      model: "nvidia/nemotron-3-super-120b-a12b:free",
      messages: [
        {
          role: "system",
          content: `
Extract knowledge graph triples from the text.

Return ONLY valid JSON array:
[
  {
    "subject": "...",
    "predicate": "...",
    "object": "..."
  }
]

IMPORTANT RULES:
- If the speaker refers to themself using "I", "me", "my", "mine",
  replace the subject with "${userId}"
- Use concise predicates in UPPER_SNAKE_CASE
- Extract only factual relationships
- No explanations
`,
        },
        {
          role: "user",
          content: text,
        },
      ],
    },
  });

  return JSON.parse(
    completion.choices?.[0]?.message?.content ?? "[]"
  );
}

async function saveKnowledgeGraph(triples: any[]) {
  const session = driver.session();

  try {
    for (const triple of triples) {
      const { subject, predicate, object } = triple;

      await session.run(
        `
        MERGE (s:Entity {name: $subject})
        MERGE (o:Entity {name: $object})
        MERGE (s)-[r:${predicate}]->(o)
        `,
        { subject, object }
      );
    }
  } finally {
    await session.close();
  }
}
/* --------------------------- SAVE MEMORY --------------------------- */

async function saveMemory(userId: string, text: string) {
  const embedding = await getEmbedding(text);

  await qdrant.upsert(COLLECTION, {
    wait: true,
    points: [
      {
        id: crypto.randomUUID(),
        vector: embedding,
        payload: {
          userId,
          text,
          createdAt: new Date().toISOString(),
        },
      },
    ],
  });
}

/* ----------------------------- CHAT ----------------------------- */

async function chat(userId: string, message: string) {
  const memories = await searchMemory(userId, message);

  const memoryContext = memories.join("\n");

  const completion = await openrouter.chat.send({
    chatRequest: {
      model: "nvidia/nemotron-3-super-120b-a12b:free",
      messages: [
        {
          role: "system",
          content: `Relevant memories about user:\n${memoryContext}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    },
  });

  const reply = completion?.choices?.[0]?.message?.content ?? "";

  await saveMemory(userId, `User: ${message}`);
  await saveMemory(userId, `Assistant: ${reply}`);

 const triples = await extractTriples(userId,message);

await saveKnowledgeGraph(triples);
  return reply;
}

/* ----------------------------- RUN ----------------------------- */

 (async () => {
  await ensureCollection();

  const response = await chat(
    "user-123",
    " My favorite programming language is typescript,and i am a fullstack developer in js and ts i am from maharashtra and i am 21 years old i love coding currently learning gen ai and ml"
  );

  console.log(response);
})();
// (async () => {
//   await saveGraphMemory("user-123", "hello");
// })();