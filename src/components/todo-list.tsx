"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Trash2, ListTodo } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { AddTodoForm } from "@/components/add-todo-form";
import { EditTodoDialog } from "@/components/edit-todo-dialog";

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/todos");
      if (!res.ok) {
        throw new Error("Failed to load todos");
      }
      const json = await res.json();
      setTodos(json.todos);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAdd = (todo: Todo) => {
    setTodos((prev) => sortTodos([todo, ...prev]));
  };

  const handleToggle = async (todo: Todo) => {
    const optimistic = { ...todo, completed: !todo.completed };
    setTodos((prev) =>
      sortTodos(prev.map((t) => (t.id === todo.id ? optimistic : t)))
    );

    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!res.ok) throw new Error();
    } catch {
      toast.error("Failed to update. Reverting.");
      setTodos((prev) =>
        sortTodos(prev.map((t) => (t.id === todo.id ? todo : t)))
      );
    }
  };

  const handleDelete = async (todo: Todo) => {
    if (!confirm(`Delete "${todo.title}"?`)) return;

    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== todo.id));

    try {
      const res = await fetch(`/api/todos/${todo.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Todo deleted");
    } catch {
      toast.error("Failed to delete. Restoring.");
      setTodos(previous);
    }
  };

  const handleUpdate = (updated: Todo) => {
    setTodos((prev) =>
      sortTodos(prev.map((t) => (t.id === updated.id ? updated : t)))
    );
  };

  const openEdit = (todo: Todo) => {
    setEditing(todo);
    setEditOpen(true);
  };

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <AddTodoForm onAdd={handleAdd} />
        </CardContent>
      </Card>

      {!loading && todos.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {activeCount} active · {completedCount} completed
          </span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <Card className="border-destructive">
          <CardContent className="pt-6 text-center space-y-3">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchTodos}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : todos.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <ListTodo className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 font-medium">No todos yet</p>
            <p className="text-sm text-muted-foreground">
              Add your first todo above to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li key={todo.id}>
              <Card>
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="pt-0.5">
                    <Checkbox
                      checked={todo.completed}
                      onCheckedChange={() => handleToggle(todo)}
                      id={`todo-${todo.id}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={`todo-${todo.id}`}
                      className={`font-medium cursor-pointer block ${
                        todo.completed
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      {todo.title}
                    </label>
                    {todo.description && (
                      <p
                        className={`text-sm mt-1 whitespace-pre-wrap ${
                          todo.completed
                            ? "line-through text-muted-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {todo.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(todo)}
                      aria-label="Edit todo"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(todo)}
                      aria-label="Delete todo"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <EditTodoDialog
        todo={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
        onUpdate={handleUpdate}
      />
    </div>
  );
}

function sortTodos(list: Todo[]): Todo[] {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
