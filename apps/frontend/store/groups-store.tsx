"use client"

import { createContext, useContext, useState } from "react"
import { createStore, useStore } from "zustand"
import type { IMyGroup, IPendingInvitation } from "@meu-projeto/types"
import { groupApi } from "@/lib/api"
import { extractErrorMessage } from "@/lib/api/errors"

type InvitationActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string }

interface GroupsState {
  groups: IMyGroup[]
  invitations: IPendingInvitation[]
  loading: boolean
  initialized: boolean
  error: string | null
  ensureLoaded: () => Promise<void>
  refreshGroups: () => Promise<void>
  refreshInvitations: () => Promise<void>
  acceptInvitation: (invitationId: string) => Promise<InvitationActionResult>
  rejectInvitation: (invitationId: string) => Promise<InvitationActionResult>
}

function createGroupsStore() {
  return createStore<GroupsState>((set, get) => ({
    groups: [],
    invitations: [],
    loading: false,
    initialized: false,
    error: null,

    ensureLoaded: async () => {
      const { initialized, loading } = get()
      if (initialized || loading) return

      set({ loading: true, error: null })
      const [groupsRes, invitationsRes] = await Promise.all([
        groupApi.getMyGroups(),
        groupApi.getMyInvitations(),
      ])

      if (groupsRes.error) {
        console.error("Failed to fetch groups:", groupsRes.error)
      }
      if (invitationsRes.error) {
        console.error("Failed to fetch invitations:", invitationsRes.error)
      }

      set({
        groups: groupsRes.data?.groups ?? [],
        invitations: invitationsRes.data?.invitations ?? [],
        loading: false,
        initialized: true,
        error: groupsRes.error?.message ?? null,
      })
    },

    refreshGroups: async () => {
      set({ loading: true, error: null })
      const result = await groupApi.getMyGroups()
      if (result.error) {
        console.error("Failed to fetch groups:", result.error)
        set({ loading: false, initialized: true, error: result.error.message })
        return
      }
      set({
        groups: result.data.groups,
        loading: false,
        initialized: true,
        error: null,
      })
    },

    refreshInvitations: async () => {
      const result = await groupApi.getMyInvitations()
      if (result.error) {
        console.error("Failed to fetch invitations:", result.error)
        return
      }
      set({ invitations: result.data.invitations })
    },

    acceptInvitation: async (invitationId) => {
      const result = await groupApi.acceptInvitation(invitationId)
      if (result.error) {
        const message =
          extractErrorMessage(result.error.body) ??
          "Não foi possível aceitar o convite."
        return { ok: false, message }
      }

      set((state) => ({
        invitations: state.invitations.filter((inv) => inv.id !== invitationId),
      }))
      await get().refreshGroups()

      return {
        ok: true,
        message:
          result.data.message || "Convite aceito! Você entrou no grupo.",
      }
    },

    rejectInvitation: async (invitationId) => {
      const result = await groupApi.rejectInvitation(invitationId)
      if (result.error) {
        const message =
          extractErrorMessage(result.error.body) ??
          "Não foi possível recusar o convite."
        return { ok: false, message }
      }

      set((state) => ({
        invitations: state.invitations.filter((inv) => inv.id !== invitationId),
      }))

      return {
        ok: true,
        message: result.data.message || "Convite recusado.",
      }
    },
  }))
}

type GroupsStore = ReturnType<typeof createGroupsStore>

const GroupsStoreContext = createContext<GroupsStore | null>(null)

export function GroupsProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => createGroupsStore())

  return (
    <GroupsStoreContext.Provider value={store}>
      {children}
    </GroupsStoreContext.Provider>
  )
}

export function useGroupsStore<T>(selector: (state: GroupsState) => T): T {
  const store = useContext(GroupsStoreContext)
  if (!store) {
    throw new Error("useGroupsStore must be used within GroupsProvider")
  }
  return useStore(store, selector)
}
