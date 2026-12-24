import { randomUUID } from "node:crypto";
import { register } from "../modules/auth/auth.service.js";
import { TEST_PASSWORD } from "./user.js";
import { createBook } from "../modules/books/books.service.js";

/** A fresh user with one empty book, so tests never share rows. */
export async function newUserWithBook(): Promise<{ userId: string; bookId: string }> {
  const user = await register(`${randomUUID()}@test.local`, TEST_PASSWORD);
  const book = await createBook(user.id, "Test book");
  return { userId: user.id, bookId: book.id };
}
