import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TodoList } from "@/components/todo-list";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-semibold">My Todos</h1>
            <p className="text-sm text-muted-foreground">
              {session.user.name || session.user.email}
            </p>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <TodoList />
      </main>
    </div>
  );
}
