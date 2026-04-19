import type { Todos } from "@/lib/db";

function toEpoch(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  const parsed = new Date(String(value)).getTime();
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

export function toTodoResponse(todo: Todos) {
  return {
    id: todo.id,
    title: todo.title,
    completed: Boolean(todo.completed),
    createdAt: toEpoch(todo.created_at),
  };
}