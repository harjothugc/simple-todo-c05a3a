import { ZodError } from "zod";

export function errorResponse(error: string, code: string, status: number) {
  return Response.json({ error, code }, { status });
}

export function badRequestResponse(error: string) {
  return errorResponse(error, "BAD_REQUEST", 400);
}

export function notFoundResponse(error: string) {
  return errorResponse(error, "NOT_FOUND", 404);
}

export function internalServerErrorResponse() {
  return errorResponse("Internal server error", "INTERNAL_SERVER_ERROR", 500);
}

export function formatZodError(error: ZodError) {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "request";
      return `${path}: ${issue.message}`;
    })
    .join("; ");
}