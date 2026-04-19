import { createTodos, listTodos } from "@/lib/db";
import {
  badRequestResponse,
  formatZodError,
  internalServerErrorResponse,
} from "@/lib/server/api-errors";
import { toTodoResponse } from "@/lib/server/todo-mappers";
import {
  createTodoBodySchema,
  listTodosQuerySchema,
} from "@/lib/validators/todos";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const query = Object.fromEntries(url.searchParams.entries());
    const queryValidation = listTodosQuerySchema.safeParse(query);

    if (!queryValidation.success) {
      return badRequestResponse(formatZodError(queryValidation.error));
    }

    const todos = await listTodos();

    return Response.json({
      todos: todos.map(toTodoResponse),
    });
  } catch {
    return internalServerErrorResponse();
  }
}

export async function POST(req: Request) {
  try {
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return badRequestResponse("Invalid JSON body");
    }

    const bodyValidation = createTodoBodySchema.safeParse(body);

    if (!bodyValidation.success) {
      return badRequestResponse(formatZodError(bodyValidation.error));
    }

    const created = await createTodos({
      title: bodyValidation.data.title,
    });

    return Response.json({
      todo: toTodoResponse(created),
    });
  } catch {
    return internalServerErrorResponse();
  }
}