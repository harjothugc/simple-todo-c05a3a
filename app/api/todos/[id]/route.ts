import { deleteTodos, updateTodos } from "@/lib/db";
import {
  badRequestResponse,
  formatZodError,
  internalServerErrorResponse,
  notFoundResponse,
} from "@/lib/server/api-errors";
import { toTodoResponse } from "@/lib/server/todo-mappers";
import { todoParamsSchema, updateTodoBodySchema } from "@/lib/validators/todos";

type TodoRouteContext = {
  params: {
    id: string;
  };
};

export async function PATCH(req: Request, context: TodoRouteContext) {
  try {
    const paramsValidation = todoParamsSchema.safeParse(context.params);
    if (!paramsValidation.success) {
      return badRequestResponse(formatZodError(paramsValidation.error));
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return badRequestResponse("Invalid JSON body");
    }

    const bodyValidation = updateTodoBodySchema.safeParse(body);
    if (!bodyValidation.success) {
      return badRequestResponse(formatZodError(bodyValidation.error));
    }

    const updated = await updateTodos(paramsValidation.data.id, {
      completed: bodyValidation.data.completed ? 1 : 0,
    });

    if (!updated) {
      return notFoundResponse("Todo not found");
    }

    return Response.json({
      todo: toTodoResponse(updated),
    });
  } catch {
    return internalServerErrorResponse();
  }
}

export async function DELETE(_req: Request, context: TodoRouteContext) {
  try {
    const paramsValidation = todoParamsSchema.safeParse(context.params);
    if (!paramsValidation.success) {
      return badRequestResponse(formatZodError(paramsValidation.error));
    }

    const deleted = await deleteTodos(paramsValidation.data.id);

    if (!deleted) {
      return notFoundResponse("Todo not found");
    }

    return Response.json({
      deletedId: deleted.id,
    });
  } catch {
    return internalServerErrorResponse();
  }
}