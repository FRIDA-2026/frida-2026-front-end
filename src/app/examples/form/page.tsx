'use client';

import { FormCheckbox } from '@/components/ui/form/FormCheckbox';
import { FormInput } from '@/components/ui/form/FormInput';
import { FormPassword } from '@/components/ui/form/FormPassword';
import { FormRadioGroup } from '@/components/ui/form/FormRadioGroup';
import { FormSelect } from '@/components/ui/form/FormSelect';
import { FormTextarea } from '@/components/ui/form/FormTextarea';
import { PageContainer } from '@/components/ui/layout/PageContainer';
import { FormPage, FormSubmitButton } from '@/components/ui/pages/FormPage';
import { Button } from '@/components/ui/shadcn/button';
import { handleExampleForm } from '../actions';

const roleOptions = [
  { label: 'Administrator', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];

const themeOptions = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'system' },
];

export default function FormExamplePage() {
  return (
    <PageContainer>
      <FormPage
        title={{ create: 'Create User', edit: 'Edit User' }}
        subtitle={{
          create: 'Fill in the details below to create a new user.',
          edit: 'Update the user information.',
        }}
        backHref="/examples"
        maxWidth="full"
        action={handleExampleForm}
      >
        {({ state: _state, formAction, isPending, fieldError }) => (
          <form action={formAction} noValidate className="flex flex-col gap-8">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-5">
              <h3 className="text-lg font-semibold">Personal Data</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormInput
                  name="name"
                  label="Full name"
                  placeholder="Enter name"
                  error={fieldError('name')}
                  required
                  autoComplete="name"
                />

                <FormInput
                  name="email"
                  label="Email"
                  type="email"
                  placeholder="email@example.com"
                  error={fieldError('email')}
                  required
                  autoComplete="email"
                />
              </div>

              <FormPassword
                name="password"
                label="Password"
                placeholder="Enter password"
                error={fieldError('password')}
                required
                autoComplete="new-password"
              />

              <FormTextarea
                name="bio"
                label="Biography"
                placeholder="Tell us a bit about yourself..."
                description="Optional description displayed on the user profile."
                error={fieldError('bio')}
              />
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-5">
              <h3 className="text-lg font-semibold">Preferences</h3>

              <FormSelect
                name="role"
                label="Role"
                options={roleOptions}
                placeholder="Select a role"
                error={fieldError('role')}
                required
              />

              <FormCheckbox
                name="newsletter"
                label="Receive newsletter by email"
                description="We will send updates about the system."
                error={fieldError('newsletter')}
              />

              <FormRadioGroup
                name="theme"
                label="System theme"
                options={themeOptions}
                orientation="horizontal"
                error={fieldError('theme')}
                required
              />
            </div>

            <div className="flex items-center gap-3 w-full">
              <Button variant="outline" type="reset" className="w-1/2">
                Clear
              </Button>
              <FormSubmitButton
                isPending={isPending}
                label={isPending ? 'Saving...' : 'Save'}
                className="w-1/2!"
              />
            </div>
          </form>
        )}
      </FormPage>
    </PageContainer>
  );
}
