import { cookies } from "next/headers"
import { TasksContent } from "./tasks-content"
import { taskApi } from "@/lib/api"
import type { ITaskWithSubtasks } from "@meu-projeto/types"

async function getTasks(): Promise<ITaskWithSubtasks[]> {
  const cookieStore = await cookies()
  const isProd = process.env.NODE_ENV === "production"
  const sessionCookie = cookieStore.get(
    isProd
      ? "__Secure-better-auth.session_token"
      : "better-auth.session_token",
  )
  const cookieHeader = sessionCookie
    ? `${sessionCookie.name}=${sessionCookie.value}`
    : ""

  const result = await taskApi.listPersonal(undefined, {
    headers: { cookie: cookieHeader },
  })

  if (result.error) {
    console.error("Failed to fetch tasks:", result.error)
    return []
  }

  return result.data.tasks ?? []
}

export default async function TasksPage() {
  const tasks = await getTasks()

  return <TasksContent initialTasks={tasks} />
}
