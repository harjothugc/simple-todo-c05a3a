import { z } from "zod";

export const listTodosQuerySchema = z.object({}).strict();

export const createTodoBodySchema = z.object({
  title: z.string(),
});

export const todoParamsSchema = z.object({
  id: z.string().min(1),
});

export const updateTodoBodySchema = z.object({
  completed: z.boolean(),
});