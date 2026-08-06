'use client';

import handleUpdate from '@/actions/auth/handleUpdate';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { Form } from '@/components/ui/form/container/Form';
import { FormInput } from '@/components/ui/form/input/text/FormInput';
import { FormSection } from '@/components/ui/form/layout/FormSection';
import { PageContainer } from '@/components/ui/layout/PageContainer';
import { FormPage, FormSubmitButton } from '@/components/ui/pages/FormPage';
import type { GetUserResponse } from '@/models/GetUserResponse';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

interface EditUserFormProps {
  user: GetUserResponse;
  isSelf: boolean;
  backHref?: string;
}

function formatEnum(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function EditUserForm({
  user,
  isSelf,
  backHref: backHrefProp,
}: EditUserFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { refresh } = useAuth();
  const backHref = backHrefProp ?? (isSelf ? '/datasets' : '/admin/users');
  const showAccountDetails = !isSelf || user.role === 'ADMIN';
  const pageTitle = isSelf ? 'Profile' : 'Edit User';
  const pageSubtitle = isSelf
    ? 'View and update your account information.'
    : `Update ${user.first_name} ${user.last_name}'s account information.`;

  const [firstName, setFirstName] = useState(user.first_name);
  const [middleName, setMiddleName] = useState(user.middle_name ?? '');
  const [lastName, setLastName] = useState(user.last_name);

  const isDirty =
    firstName !== user.first_name ||
    middleName !== (user.middle_name ?? '') ||
    lastName !== user.last_name;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const action = handleUpdate.bind(null, user.id) as any;

  const onSuccess = useCallback(() => {
    // Refresh the AuthContext user so the sidebar name updates without a reload
    void refresh();
    toast.success('Profile updated.');
    router.refresh();
  }, [router, toast, refresh]);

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
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                error={fieldError('first_name')}
                required
              />
              <FormInput
                name="middle_name"
                label="Middle Name"
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value)}
                error={fieldError('middle_name')}
              />
              <FormInput
                name="last_name"
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                error={fieldError('last_name')}
                required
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
