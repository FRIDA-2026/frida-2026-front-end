'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import { Pencil, Trash2, UserX, Users } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { ListPage } from '@/components/ui/pages/ListPage';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Suspense, useCallback, useMemo } from 'react';

interface ExampleUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
}

function fetchUsers(): { items: ExampleUser[]; total: number } {
  const all = Array.from({ length: 87 }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? 'Admin' : i % 3 === 1 ? 'Editor' : 'Viewer',
    status: (i % 5 === 0 ? 'inactive' : 'active') as 'active' | 'inactive',
  }));
  return { items: all, total: all.length };
}

export default function TableExamplePage() {
  const { items, total } = useMemo(() => fetchUsers(), []);
  const toast = useToast();

  const handleSoftDelete = useCallback(
    (user: ExampleUser) => {
      if (window.confirm(`Are you sure you want to disable ${user.name}?`)) {
        toast.success(`${user.name} has been disabled.`);
      }
    },
    [toast],
  );

  const handleHardDelete = useCallback(
    (user: ExampleUser) => {
      if (user.status !== 'inactive') {
        toast.error('Only inactive users can be permanently deleted.');
        return;
      }
      if (
        window.confirm(
          `Are you sure you want to permanently delete ${user.name}? This action is irreversible!`,
        )
      ) {
        toast.success(`${user.name} has been permanently deleted.`);
      }
    },
    [toast],
  );

  const columns: ColumnDef<ExampleUser>[] = React.useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        id: 'name',
      },
      {
        accessorKey: 'email',
        header: 'Email',
        id: 'email',
      },
      {
        accessorKey: 'role',
        header: 'Role',
        id: 'role',
        cell: ({ row }) => (
          <Badge variant="secondary">{row.original.role}</Badge>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        id: 'status',
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === 'active' ? 'default' : 'outline'}
          >
            {row.original.status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: '',
        meta: { className: 'w-[1px]' },
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="#" aria-label="Edit user">
                    <Pencil className="h-4 w-4" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit user</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleSoftDelete(row.original)}
                  aria-label="Disable user"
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
                  onClick={() => handleHardDelete(row.original)}
                  aria-label="Permanently delete user"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Permanently delete</TooltipContent>
            </Tooltip>
          </div>
        ),
      },
    ],
    [handleSoftDelete, handleHardDelete],
  );

  return (
    <Suspense fallback={<div>Loading list...</div>}>
      <ListPage<ExampleUser>
        title="Users"
        subtitle="Paginated list with TanStack Table — search, sorting, filters and pagination."
        backHref="/examples"
        columns={columns}
        data={items}
        total={total}
        page={1}
        perPage={10}
        search=""
        sort="asc"
        sortBy="name"
        searchable
        searchPlaceholder="Search by name or email..."
        
        // Handlers exigidos pelo ListPageProps:
        onSearchChange={() => {}}
        onPageChange={() => {}}
        onPerPageChange={() => {}}
        onPrevPage={() => {}}
        onNextPage={() => {}}
        onToggleSort={() => {}}

        filters={[
          {
            id: 'role',
            label: 'Role',
            type: 'select',
            options: [
              { label: 'Admin', value: 'admin' },
              { label: 'Editor', value: 'editor' },
              { label: 'Viewer', value: 'viewer' },
            ],
          },
          {
            id: 'status',
            label: 'Status',
            type: 'checkbox',
            options: [
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ],
          },
        ]}
        newItemHref="#"
        newItemLabel="New User"
        emptyState={{
          icon: Users,
          title: 'No users found',
          description: 'No users match your search.',
        }}
      />
    </Suspense>
  );
}
