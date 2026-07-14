'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Pencil, UserX, Trash2 } from 'lucide-react';
import type { User } from '@/models/user';
import { Button } from '@/components/ui/shadcn/button';
import { Badge } from '@/components/ui/shadcn/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/pages/userManagement/data-table/dropdown-menu';

const STATUS_CONFIG: Record<
  string,
  { label: string; dot: string; text: string }
> = {
  ACTIVE: {
    label: 'Active',
    dot: 'bg-success',
    text: 'text-success-text',
  },
  DISABLED: {
    label: 'Disabled',
    dot: 'bg-warning',
    text: 'text-warning-text',
  },
  DELETED: {
    label: 'Deleted',
    dot: 'bg-destructive',
    text: 'text-destructive-text',
  },
  PENDING: {
    label: 'Pending',
    dot: 'bg-info',
    text: 'text-info-text',
  },
};

// Header
function makeHeader(label: string) {
  return () => label;
}

export function buildUserColumns(opts: {
  onEdit: (user: User) => void;
  onSoftDelete: (user: User) => Promise<void>;
  onHardDelete: (user: User) => Promise<void>;
}): ColumnDef<User>[] {
  return [
    {
      accessorKey: 'first_name',
      header: makeHeader('Name'),
      enableSorting: true,
      cell: ({ row }) => {
        const u = row.original;
        const fullName = [u.first_name, u.middle_name, u.last_name]
          .filter(Boolean)
          .join(' ');
        return <div className="font-medium">{fullName}</div>;
      },
    },
    {
      accessorKey: 'email',
      header: makeHeader('Email'),
      enableSorting: true,
    },
    {
      accessorKey: 'role',
      header: makeHeader('Role'),
      enableSorting: true,
      cell: ({ row }) => <Badge variant="secondary">{row.original.role}</Badge>,
    },
    {
      accessorKey: 'status',
      header: makeHeader('Status'),
      enableSorting: true,
      cell: ({ row }) => {
        const status = row.original.status;
        const cfg = STATUS_CONFIG[status] ?? {
          label: status,
          dot: 'bg-muted-foreground',
          text: 'text-muted-foreground',
        };

        return (
          <div className="flex items-center gap-2 px-1">
            <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
            <span className={`text-sm font-medium ${cfg.text}`}>
              {cfg.label}
            </span>
          </div>
        );
      },
    },

    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const user = row.original;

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
                Soft delete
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
        );
      },
    },
  ];
}
