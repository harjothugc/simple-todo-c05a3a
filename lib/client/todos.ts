export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
};

type TodosResponse = {
  todos: Todo[];
};

type TodoResponse = {
  todo: Todo;
};

type DeleteResponse = {
  deletedId: string;
};

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>).error ||
          (payload as Record<string, unknown>).message
        : null;

    throw new Error(
      typeof message === "string" && message.length > 0
        ? message
        : "Request failed. Please try again."
    );
  }

  return payload as T;
}

export async function getTodos() {
  return request<TodosResponse>("/api/todos", {
    method: "GET",
  });
}

export async function createTodo(title: string) {
  return request<TodoResponse>("/api/todos", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export async function toggleTodo(id: string, completed: boolean) {
  return request<TodoResponse>(`/api/todos/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ completed }),
  });
}

export async function removeTodo(id: string) {
  return request<DeleteResponse>(`/api/todos/${id}`, {
    method: "DELETE",
  });
}