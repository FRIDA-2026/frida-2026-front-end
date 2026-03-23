"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, UserX, Trash2 } from "lucide-react"
import type { User } from "@/models/user"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

   const STATUS_CONFIG: Record<string, { label: string; dot: string; text: string }> = {
   ACTIVE: {
     label: "Active",
     dot: "bg-emerald-500",
     text: "text-emerald-700",
   },
   DISABLED: {
     label: "Disabled",
     dot: "bg-amber-500",
     text: "text-amber-700",
   },
   DELETED: {
     label: "Deleted",
     dot: "bg-rose-500",
     text: "text-rose-700",
   },
   PENDING: {
     label: "Pending",
     dot: "bg-sky-500",
     text: "text-sky-700",
   },
 }

// Header
function makeHeader(label: string) {
  return ({ column }: { column: any }) => (
    <button
      type="button"
      className="bg-transparent border-0 p-0 text-white cursor-pointer select-none"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      style={{ userSelect: "none" }}
    >
      {label}
    </button>
  )
}

export function buildUserColumns(opts: {
  onEdit: (user: User) => void
  onSoftDelete: (user: User) => Promise<void>
  onHardDelete: (user: User) => Promise<void>
  sortBy?: string
  sort?: 'asc' | 'desc'
  onToggleSort?: (column: string, direction: 'asc' | 'desc') => void; 
}): ColumnDef<User>[] {
  return [
    {
      accessorKey: "first_name",
      header: makeHeader("Name"),
      enableSorting: true,
      cell: ({ row }) => {
        const u = row.original
        const fullName = [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ")
        return <div className="font-medium">{fullName}</div>
      },
    },
    {
      accessorKey: "email",
      header: makeHeader("Email"),
      enableSorting: true,
    },
    {
      accessorKey: "role",
      header: makeHeader("Role"),
      enableSorting: true,
      cell: ({ row }) => <Badge variant="secondary">{row.original.role}</Badge>,
    },
    {
      accessorKey: "status",
      header: makeHeader("Status"),
      enableSorting: true,
      cell: ({ row }) => {
        const status = row.original.status
        const cfg = STATUS_CONFIG[status] ?? {
          label: status,
          dot: "bg-gray-400",
          text: "text-gray-600",
        }

        return (
          <div className="flex items-center gap-2 px-1">
            <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
            <span className={`text-sm font-medium ${cfg.text}`}>{cfg.label}</span>
          </div>
        )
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
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => opts.onEdit(user)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => opts.onSoftDelete(user)}>
                <UserX className="mr-2 h-4 w-4" />
                Disable (soft delete)
              </DropdownMenuItem>

              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => opts.onHardDelete(user)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Hard delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}