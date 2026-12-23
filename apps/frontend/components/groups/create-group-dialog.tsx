"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createGroupSchema, type CreateGroupInput } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { groupApi } from "@/lib/api"

type CreateGroupDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function CreateGroupDialog({
    open,
    onOpenChange,
    onSuccess,
}: CreateGroupDialogProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CreateGroupInput>({
        resolver: zodResolver(createGroupSchema),
        defaultValues: {
            name: "",
        },
    })

    useEffect(() => {
        if (open) {
            reset({ name: "" })
        }
    }, [open, reset])

    async function onSubmit(data: CreateGroupInput) {
        const result = await groupApi.createGroup(data)
        if (result.error) {
            console.error("Failed to create group:", result.error)
            return
        }
        reset()
        onOpenChange(false)
        onSuccess?.()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Criar novo grupo</DialogTitle>
                    <DialogDescription>
                        Dê um nome ao seu grupo. Você poderá adicionar membros depois.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(onSubmit) as (e: React.FormEvent) => void}
                    className="flex flex-col gap-4"
                >
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="name">Nome do grupo</Label>
                        <Input
                            id="name"
                            {...register("name")}
                            placeholder="Ex: Equipe de Design"
                            autoFocus
                        />
                        {errors.name && (
                            <p className="text-sm text-destructive">
                                {errors.name.message}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Criando..." : "Criar grupo"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
