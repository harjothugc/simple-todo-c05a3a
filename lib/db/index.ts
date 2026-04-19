import { createClient } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const client = createClient({
  url: process.env.LIBSQL_URL ?? "file:./app.db",
  authToken: process.env.LIBSQL_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
export { schema };

export type Todos = typeof schema.todos.$inferSelect;

export async function listTodos() {
  return db.select().from(schema.todos).all();
}

export async function getTodosById(id: string) {
  return db.select().from(schema.todos).where(eq(schema.todos.id, id)).get();
}

export async function createTodos(
  data: Pick<typeof schema.todos.$inferInsert, "title"> &
    Partial<Pick<typeof schema.todos.$inferInsert, "completed">>,
) {
  return db
    .insert(schema.todos)
    .values({
      id: crypto.randomUUID(),
      created_at: new Date(),
      title: data.title,
      completed: data.completed ?? 0,
    })
    .returning()
    .get();
}

export async function updateTodos(
  id: string,
  patch: Partial<Pick<typeof schema.todos.$inferInsert, "title" | "completed">>,
) {
  const updateData: Partial<Pick<typeof schema.todos.$inferInsert, "title" | "completed">> = {};

  if (patch.title !== undefined) updateData.title = patch.title;
  if (patch.completed !== undefined) updateData.completed = patch.completed;

  if (Object.keys(updateData).length === 0) {
    return getTodosById(id);
  }

  return db.update(schema.todos).set(updateData).where(eq(schema.todos.id, id)).returning().get();
}

export async function deleteTodos(id: string) {
  return db.delete(schema.todos).where(eq(schema.todos.id, id)).returning().get();
}