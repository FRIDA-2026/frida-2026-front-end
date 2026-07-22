'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Trash2, UserX } from 'lucide-react';
import type { User } from '@/models/user';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';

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
      cell: ({ row }) => (
        <Badge variant="secondary">
          {row.original.role}
        </Badge>
      ),
    },

    {
      accessorKey: 'status',
      header: makeHeader('Status'),
      enableSorting: true,
      cell: ({ row }) => {
        const status = row.original.status;

        return (
          <Badge variant={status === 'ACTIVE' ? 'default' : 'outline'}>
            {{
              ACTIVE: 'Active',
              DISABLED: 'Disabled',
              DELETED: 'Deleted',
              PENDING: 'Pending',
            }[status] ?? status}
          </Badge>
        );
      },
    },

    {
      id: 'actions',
      header: '',
      meta: {
        className: 'w-[1px]',
      },
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex justify-end gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => opts.onEdit(user)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit user</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => opts.onSoftDelete(user)}
                >
                  <UserX className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Disable user</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => opts.onHardDelete(user)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Permanently delete</TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
  ];
}