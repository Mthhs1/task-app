"use client"

import { Suspense } from "react"
import { Plus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { CreateGroupDialog } from "@/components/groups/create-group-dialog"
import { GroupCard } from "@/components/groups/group-card"
import { GroupFilterBar } from "@/components/groups/group-filter-bar"
import { GroupTaskCreateDialog } from "@/components/groups/group-task-create-dialog"
import { InviteByUsernameDialog } from "@/components/groups/invite-by-username"
import { PendingInvitationsCard } from "@/components/groups/pending-invitations-card"
import { TaskDialog } from "@/components/tasks/task-dialog"
import { useGroupsBoard } from "@/hooks/use-groups-board"

function GroupsLoadingFallback() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

function GroupsPageContent() {
  const {
    groups,
    visibleGroups,
    selectedGroupId,
    setSelectedGroupId,
    filters,
    setFilters,
    loading,
    loadingTasks,
    getTasksForGroup,
    createGroupOpen,
    setCreateGroupOpen,
    taskCreateDialogOpen,
    setTaskCreateDialogOpen,
    taskCreateTargetGroupId,
    openTaskCreateForGroup,
    selectedTask,
    taskDialogOpen,
    setTaskDialogOpen,
    handleTaskClick,
    inviteTargetGroup,
    openInviteForGroup,
    closeInviteDialog,
    refreshGroups,
    refreshGroupTasks,
  } = useGroupsBoard()

  if (loading) {
    return <GroupsLoadingFallback />
  }

  if (groups.length === 0) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <PendingInvitationsCard />
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
          <EmptyState
            icon={<Users className="size-12" />}
            title="Você não participa de nenhum grupo"
            description="Crie um novo grupo para colaborar com outras pessoas e organizar tarefas em equipe."
            action={
              <Button onClick={() => setCreateGroupOpen(true)} size="lg">
                <Plus className="mr-2 size-4" />
                Criar novo grupo
              </Button>
            }
          />
        </div>
        <CreateGroupDialog
          open={createGroupOpen}
          onOpenChange={setCreateGroupOpen}
          onSuccess={refreshGroups}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <PendingInvitationsCard />

      <GroupFilterBar
        groups={groups}
        selectedGroupId={selectedGroupId}
        onSelectGroup={setSelectedGroupId}
        filters={filters}
        onFiltersChange={setFilters}
        onCreateGroupClick={() => setCreateGroupOpen(true)}
      />

      {loadingTasks ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              tasks={getTasksForGroup(group.id)}
              onCreateTask={openTaskCreateForGroup}
              onInviteMember={openInviteForGroup}
              onTaskClick={handleTaskClick}
            />
          ))}
        </div>
      )}

      <CreateGroupDialog
        open={createGroupOpen}
        onOpenChange={setCreateGroupOpen}
        onSuccess={refreshGroups}
      />

      <GroupTaskCreateDialog
        open={taskCreateDialogOpen}
        onOpenChange={setTaskCreateDialogOpen}
        groups={groups}
        defaultGroupId={taskCreateTargetGroupId ?? selectedGroupId ?? undefined}
        onSuccess={(createdGroupId) => {
          void refreshGroupTasks(createdGroupId)
        }}
      />

      <InviteByUsernameDialog
        group={inviteTargetGroup}
        open={!!inviteTargetGroup}
        onOpenChange={(open) => {
          if (!open) closeInviteDialog()
        }}
      />

      <TaskDialog
        task={selectedTask}
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
      />
    </div>
  )
}

export default function GroupsPage() {
  return (
    <Suspense fallback={<GroupsLoadingFallback />}>
      <GroupsPageContent />
    </Suspense>
  )
}
