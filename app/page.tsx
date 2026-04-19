"use client";

import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { createTodo, getTodos, removeTodo, Todo, toggleTodo } from "@/lib/client/todos";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}

export default function Page() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingById, setPendingById] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadTodos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getTodos();
      startTransition(() => {
        setTodos(data.todos);
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  const sortedTodos = useMemo(
    () => [...todos].sort((a, b) => b.createdAt - a.createdAt),
    [todos]
  );

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.completed).length,
    [todos]
  );

  const setPendingForId = (id: string, value: boolean) => {
    setPendingById((prev) => ({ ...prev, [id]: value }));
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = title.trim();

    if (!trimmed) {
      setFormError("Please enter a task title.");
      return;
    }

    setFormError(null);
    setError(null);
    setIsCreating(true);

    try {
      const data = await createTodo(trimmed);
      startTransition(() => {
        setTodos((prev) => [data.todo, ...prev]);
      });
      setTitle("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggle = async (todo: Todo) => {
    setError(null);
    setPendingForId(todo.id, true);

    try {
      const data = await toggleTodo(todo.id, !todo.completed);
      startTransition(() => {
        setTodos((prev) =>
          prev.map((item) => (item.id === todo.id ? data.todo : item))
        );
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPendingForId(todo.id, false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setPendingForId(id, true);

    try {
      await removeTodo(id);
      startTransition(() => {
        setTodos((prev) => prev.filter((item) => item.id !== id));
      });
    } catch (err) {
      setError(getErrorMessage(err));
      setPendingForId(id, false);
      return;
    }

    setPendingForId(id, false);
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-10 sm:px-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur">
        <div className="mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            Simple Todo
          </p>
          <h1 className="text-3xl font-semibold text-white sm:text-4xl">
            Keep your tasks clear and done.
          </h1>
          <p className="text-sm text-slate-300">
            Add what matters now, check it off when finished, and remove the rest.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <label htmlFor="todo-title" className="text-sm font-medium text-slate-200">
            New task
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="todo-title"
              data-testid="todo-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              placeholder="Write a task title..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              aria-invalid={Boolean(formError)}
            />
            <button
              type="submit"
              data-testid="add-todo-button"
              disabled={isCreating || title.trim().length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adding
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add task
                </>
              )}
            </button>
          </div>
          {formError ? (
            <p data-testid="todo-form-error" className="text-sm text-rose-400">
              {formError}
            </p>
          ) : null}
        </form>

        <div
          data-testid="todo-result"
          className="mt-6 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-300"
        >
          <span>{todos.length} total task{todos.length === 1 ? "" : "s"}</span>
          <span className="text-violet-300">
            {completedCount} completed
          </span>
        </div>

        {error ? (
          <div
            data-testid="todo-error"
            className="mt-4 flex flex-col gap-3 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              data-testid="retry-load-button"
              onClick={() => void loadTodos()}
              className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-900/50"
            >
              Retry
            </button>
          </div>
        ) : null}

        <section className="mt-6">
          {isLoading ? (
            <div
              data-testid="todo-loading"
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-6 text-sm text-slate-300"
            >
              <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
              Loading tasks...
            </div>
          ) : sortedTodos.length === 0 ? (
            <div
              data-testid="todo-list"
              className="rounded-xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-10 text-center text-sm text-slate-400"
            >
              No tasks yet. Add one above to get started.
            </div>
          ) : (
            <ul data-testid="todo-list" className="space-y-3">
              {sortedTodos.map((todo) => {
                const isRowPending = Boolean(pendingById[todo.id]);

                return (
                  <li
                    key={todo.id}
                    data-testid="todo-item"
                    className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  >
                    <button
                      type="button"
                      data-testid="toggle-todo-button"
                      onClick={() => void handleToggle(todo)}
                      disabled={isRowPending}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                        todo.completed
                          ? "border-violet-400/40 bg-violet-500/20 text-violet-300 hover:bg-violet-500/30"
                          : "border-slate-700 bg-slate-900 text-slate-400 hover:border-violet-500/60 hover:text-violet-300"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                      aria-label={todo.completed ? "Mark as incomplete" : "Mark as complete"}
                    >
                      {isRowPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </button>

                    <p
                      className={`flex-1 text-sm ${
                        todo.completed
                          ? "text-slate-500 line-through"
                          : "text-slate-100"
                      }`}
                    >
                      {todo.title}
                    </p>

                    <button
                      type="button"
                      data-testid="delete-todo-button"
                      onClick={() => void handleDelete(todo.id)}
                      disabled={isRowPending}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 transition hover:border-rose-500/60 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {(isPending || isCreating) && !isLoading ? (
          <p className="mt-4 text-xs text-slate-500">Saving changes…</p>
        ) : null}
      </section>
    </main>
  );
}