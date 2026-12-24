import "dotenv/config";
import { randomUUID } from "node:crypto";
import { db } from "./index.js";
import { user, book, note, scene } from "./schema.js";
import { hashPassword } from "../lib/password.js";
import { eq } from "drizzle-orm";

async function seed(): Promise<void> {
  // The demo account, with its public password, is for development only.
  if (process.env.NODE_ENV === "production") {
    throw new Error("db:seed refuses to run with NODE_ENV=production");
  }
  const email = "demo@writing.app";
  const password = "demo@writing.app";

  const existing = await db.select().from(user).where(eq(user.email, email));
  let userId: string;
  if (existing[0]) {
    userId = existing[0].id;
    await db.update(user).set({ passwordHash: await hashPassword(password) }).where(eq(user.id, userId));
    console.log("Reusing existing demo user, password reset", userId);
  } else {
    const [created] = await db
      .insert(user)
      .values({
        id: randomUUID(),
        email,
        passwordHash: await hashPassword(password),
        authProvider: "email",
      })
      .returning();
    userId = created!.id;
    console.log("Created demo user", userId);
  }

  const [demoBook] = await db
    .select()
    .from(book)
    .where(eq(book.ownerId, userId))
    .limit(1);

  let bookId: string;
  if (demoBook) {
    bookId = demoBook.id;
    console.log("Reusing existing demo book", bookId);
  } else {
    const [b] = await db
      .insert(book)
      .values({ id: randomUUID(), ownerId: userId, title: "My First Novel" })
      .returning();
    bookId = b!.id;

    // Create sample notes
    const notes = [
      { title: "Theme", content: "The story explores the tension between duty and desire." },
      { title: "Setting", content: "A rain-soaked coastal town in southern Italy, late autumn." },
      { title: "Tone", content: "Melancholic but hopeful. Think earlymorning light after a storm." },
    ];

    let order = 0;
    for (const n of notes) {
      await db.insert(note).values({
        id: randomUUID(),
        bookId,
        title: n.title,
        content: n.content,
        orderIndex: order++,
      });
    }

    // Create sample scenes
    const scenes = [
      { title: "The Café", content: "Marco sits in a café watching the rain, deciding to leave.", category: "exposition" as const },
      { title: "The Stranger Arrives", content: "A woman sits down uninvited and slides a photograph across the table.", category: "character_intro" as const },
      { title: "The Decision", content: "Marco hesitates, then agrees to help — knowing it changes everything.", category: "rising_action" as const },
    ];

    for (const [i, s] of scenes.entries()) {
      await db.insert(scene).values({
        id: randomUUID(),
        bookId,
        title: s.title,
        content: s.content,
        category: s.category,
        orderInChapter: i,
        chronologicalOrder: i,
      });
    }

    console.log("Created demo book with notes and scenes", bookId);
  }

  console.log("\nSeed complete. Demo login:");
  console.log(`  email:    ${email}`);
  console.log(`  password: ${password}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
