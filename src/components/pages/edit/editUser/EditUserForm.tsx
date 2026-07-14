'use client';

import handleUpdate from '@/actions/auth/handleUpdate';
import { useActionToast } from '@/hooks/useActionToast';
import FormBox from '@/components/ui/form/FormBox';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import { GetUserResponse } from '@/models/GetUserResponse';
import { useRouter } from 'next/navigation';
import { ChangeEvent, useActionState, useState } from 'react';
import SaveChangesButton from './SaveChangesButton';
import UserCard from './UserCard';

interface EditUserFormProps {
  user: GetUserResponse;
  isSelf: boolean;
}

export default function EditUserForm({
  user,
  isSelf: _isSelf,
}: EditUserFormProps) {
  const handleUpdateWithId = handleUpdate.bind(null, user.id);
  const [state, formAction, isPending] = useActionState(
    handleUpdateWithId,
    null,
  );
  const router = useRouter();

  useActionToast(
    state,
    () => {
      router.refresh();
    },
    'Updated user information.',
  );

  const currentFirstName = user.first_name;

  const response = user.middle_name;
  let currentMiddleName: string;
  if (response === null || response === undefined) {
    currentMiddleName = '';
  } else {
    currentMiddleName = response;
  }

  const currentLastName = user.last_name;

  const [newFirstName, setNewFirstName] = useState<string>(currentFirstName);
  const [newMiddleName, setNewMiddleName] = useState<string>(currentMiddleName);
  const [newLastName, setNewLastName] = useState<string>(currentLastName);

  function handleFirstNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNewFirstName(event.target.value);
  }

  function handleMiddleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNewMiddleName(event.target.value);
  }

  function handleLastNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNewLastName(event.target.value);
  }

  function isNotModified() {
    return !(
      currentFirstName.trim() !== newFirstName.trim() ||
      currentMiddleName.trim() !== newMiddleName.trim() ||
      currentLastName.trim() !== newLastName.trim()
    );
  }

  return (
    <div className="flex flex-col gap-8 items-center justify-center">
      <div className="text-left mr-auto flex flex-col gap-3">
        <h1 className="m-0 text-foreground text-3xl font-bold tracking-tight">
          Edit Profile
        </h1>
      </div>

      <UserCard
        firstName={newFirstName}
        middleName={newMiddleName}
        lastName={newLastName}
        email={user.email}
      />

      <FormBox label="Personal Information">
        <form action={formAction} noValidate>
          <div className="flex flex-col gap-6 sm:gap-8">
            <FormInputField
              name="first_name"
              label="First Name"
              value={newFirstName}
              onChange={handleFirstNameChange}
              error={state?.type === 'fail' && !!state?.details?.first_name}
              errorDetails={
                state?.type === 'fail' && state?.details?.first_name
                  ? state.details.first_name.errors[0]
                  : undefined
              }
            />

            <FormInputField
              name="middle_name"
              label="Middle Name (optional)"
              value={newMiddleName}
              onChange={handleMiddleNameChange}
              error={state?.type === 'fail' && !!state?.details?.middle_name}
              errorDetails={
                state?.type === 'fail' && state?.details?.middle_name
                  ? state.details.middle_name.errors[0]
                  : undefined
              }
            />

            <FormInputField
              name="last_name"
              label="Last Name"
              value={newLastName}
              onChange={handleLastNameChange}
              error={state?.type === 'fail' && !!state?.details?.last_name}
              errorDetails={
                state?.type === 'fail' && state?.details?.last_name
                  ? state.details.last_name.errors[0]
                  : undefined
              }
            />

            <SaveChangesButton
              isPending={isPending}
              disabled={isNotModified()}
            />
          </div>
        </form>
      </FormBox>
    </div>
  );
}
