"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, UserX, Trash2 } from "lucide-react"

import type { User } from "@/services/usersService"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function buildUserColumns(opts: {
  onEdit: (user: User) => void
  onSoftDeleteNotImplemented: (user: User) => void
  onHardDeleteNotImplemented: (user: User) => void
}): ColumnDef<User>[] {
  return [
    {
      accessorKey: "first_name",
      header: "Nome",
      cell: ({ row }) => {
        const u = row.original
        const fullName = [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ")
        return <div className="font-medium">{fullName}</div>
      },
    },
    { accessorKey: "email", header: "Email" },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <Badge variant="secondary">{row.original.role}</Badge>,
    },
    {
  accessorKey: "is_active",
  header: "Status",
  cell: ({ row }) => {
    const raw = (row.original as any).is_active

    if (raw === undefined || raw === null) {
      return <Badge variant="secondary">N/A</Badge> // ou "—"
    }

    return raw ? <Badge>Ativo</Badge> : <Badge variant="outline">Inativo</Badge>
  },
},
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => opts.onEdit(user)}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => opts.onSoftDeleteNotImplemented(user)}>
                <UserX className="mr-2 h-4 w-4" />
                Desativar (soft delete) — não implementado
              </DropdownMenuItem>

              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => opts.onHardDeleteNotImplemented(user)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir (hard delete) — não implementado
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}