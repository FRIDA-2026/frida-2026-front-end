'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Users } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { ListPage } from '@/components/ui/pages/ListPage';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Suspense, useMemo } from 'react';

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
        cell: () => (
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" asChild>
              <Link href="#">Edit</Link>
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <Suspense fallback={<div>Loading list...</div>}>
      <ListPage
        title="Users"
        subtitle="Paginated list with TanStack Table — search, sorting, filters and pagination."
        backHref="/examples"
        columns={columns}
        data={items}
        total={total}
        searchable
        searchPlaceholder="Search by name or email..."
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
