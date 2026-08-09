'use client';

import { FormInput } from '@/components/ui/form/input/text/FormInput';
import { Button } from '@/components/ui/shadcn/button';
import { Owner } from '@/models/dataset/Owner';
import { useMemo, useState, type KeyboardEvent } from 'react';

interface OwnerAddFormProps {
  onAdd: (owner: Owner) => void;
  onCancel: () => void;
}

export default function OwnerAddForm({ onAdd, onCancel }: OwnerAddFormProps) {
  const [owner, setOwner] = useState<Owner>({
    first_name: '',
    last_name: '',
    orcid_id: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Owner, string>>>(
    {},
  );

  // Stable error objects so FormField's dismissal (compared by identity)
  // isn't invalidated by unrelated re-renders.
  const firstNameError = useMemo(
    () => (errors.first_name ? { errors: [errors.first_name] } : undefined),
    [errors.first_name],
  );
  const lastNameError = useMemo(
    () => (errors.last_name ? { errors: [errors.last_name] } : undefined),
    [errors.last_name],
  );

  function update(key: keyof Owner, value: string) {
    setOwner((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function handleAdd() {
    const nextErrors = {
      first_name: owner.first_name.trim()
        ? undefined
        : 'First name is required.',
      last_name: owner.last_name.trim() ? undefined : 'Last name is required.',
    };
    if (nextErrors.first_name || nextErrors.last_name) {
      setErrors(nextErrors);
      return;
    }
    onAdd({
      first_name: owner.first_name.trim(),
      last_name: owner.last_name.trim(),
      orcid_id: owner.orcid_id?.trim() || undefined,
    });
  }

  // Enter adds the owner instead of submitting the whole form.
  function handleEnterAdds(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          name="first_name"
          label="First Name"
          placeholder="Enter the owner's first name"
          required
          value={owner.first_name}
          onChange={(e) => update('first_name', e.target.value)}
          onKeyDown={handleEnterAdds}
          error={firstNameError}
        />
        <FormInput
          name="last_name"
          label="Last Name"
          placeholder="Enter the owner's last name"
          required
          value={owner.last_name}
          onChange={(e) => update('last_name', e.target.value)}
          onKeyDown={handleEnterAdds}
          error={lastNameError}
        />
      </div>

      <FormInput
        name="orcid_id"
        label="ORCID ID"
        placeholder="0000-0001-2345-6789"
        value={owner.orcid_id ?? ''}
        onChange={(e) => update('orcid_id', e.target.value)}
        onKeyDown={handleEnterAdds}
      />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" onClick={handleAdd}>
          Add Owner
        </Button>
      </div>
    </div>
  );
}
