'use client';

import handleUpdate from '@/actions/auth/handleUpdate';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { Form } from '@/components/ui/form/Form';
import { FormInput } from '@/components/ui/form/FormInput';
import { FormSection } from '@/components/ui/form/FormSection';
import { PageContainer } from '@/components/ui/layout/PageContainer';
import { FormPage, FormSubmitButton } from '@/components/ui/pages/FormPage';
import type { GetUserResponse } from '@/models/GetUserResponse';
import { useRouter } from 'next/navigation';
import { useCallback, useState, type ChangeEvent } from 'react';

interface EditUserFormProps {
  user: GetUserResponse;
  isSelf: boolean;
}

function formatEnum(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function EditUserForm({ user, isSelf }: EditUserFormProps) {
  const router = useRouter();
  const toast = useToast();
  const backHref = isSelf ? '/datasets' : '/admin/users';
  const showAccountDetails = !isSelf || user.role === 'ADMIN';
  const [isDirty, setIsDirty] = useState(false);
  const pageTitle = isSelf ? 'Profile' : 'Edit User';
  const pageSubtitle = isSelf
    ? 'View and update your account information.'
    : `Update ${user.first_name} ${user.last_name}'s account information.`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const action = handleUpdate.bind(null, user.id) as any;

  const onSuccess = useCallback(() => {
    toast.success('Profile updated.');
    router.refresh();
    setIsDirty(false);
  }, [router, toast]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const form = event.currentTarget.form;
    if (!form) return;
    const fd = new FormData(form);
    const first = (fd.get('first_name') as string) || '';
    const middle = (fd.get('middle_name') as string) || '';
    const last = (fd.get('last_name') as string) || '';

    const hasChanges =
      first !== user.first_name ||
      middle !== (user.middle_name ?? '') ||
      last !== user.last_name;

    setIsDirty(hasChanges);
  }

  return (
    <PageContainer>
      <FormPage
        entity={user}
        title={{ create: pageTitle, edit: pageTitle }}
        subtitle={{
          create: pageSubtitle,
          edit: pageSubtitle,
        }}
        backHref={backHref}
        maxWidth="full"
        action={action}
        onSuccess={onSuccess}
      >
        {({ formAction, isPending, fieldError, entity }) => (
          <Form action={formAction}>
            <FormSection title="Personal Information">
              <FormInput
                name="first_name"
                label="First Name"
                defaultValue={entity?.first_name}
                error={fieldError('first_name')}
                required
                onChange={handleChange}
              />
              <FormInput
                name="middle_name"
                label="Middle Name"
                defaultValue={entity?.middle_name ?? ''}
                error={fieldError('middle_name')}
                onChange={handleChange}
              />
              <FormInput
                name="last_name"
                label="Last Name"
                defaultValue={entity?.last_name}
                error={fieldError('last_name')}
                required
                onChange={handleChange}
              />
              <FormInput
                name="email_display"
                label="Email"
                defaultValue={entity?.email}
                disabled
              />
            </FormSection>

            {showAccountDetails && (
              <FormSection title="Account Details">
                <FormInput
                  name="role_display"
                  label="Role"
                  defaultValue={entity?.role ? formatEnum(entity.role) : ''}
                  disabled
                />
                <FormInput
                  name="status_display"
                  label="Status"
                  defaultValue={entity?.status ? formatEnum(entity.status) : ''}
                  disabled
                />
              </FormSection>
            )}

            <FormSubmitButton
              isPending={isPending}
              disabled={!isDirty}
              label="Save Changes"
            />
          </Form>
        )}
      </FormPage>
    </PageContainer>
  );
}
