'use client';

import handleCreateDataset from '@/actions/datasets/handleCreateDataset';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { Form } from '@/components/ui/form/container/Form';
import { FormFileUpload } from '@/components/ui/form/input/file/FormFileUpload';
import { FormListField } from '@/components/ui/form/input/list/FormListField';
import { FormInput } from '@/components/ui/form/input/text/FormInput';
import { FormTagInput } from '@/components/ui/form/input/text/FormTagInput';
import { FormTextarea } from '@/components/ui/form/input/text/FormTextarea';
import { FormSection } from '@/components/ui/form/layout/FormSection';
import { PageContainer } from '@/components/ui/layout/PageContainer';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { FormPage, FormSubmitButton } from '@/components/ui/pages/FormPage';
import { Owner } from '@/models/dataset/Owner';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState, useTransition } from 'react';

import OwnerAddForm from './OwnerAddForm';

const createDatasetAction = handleCreateDataset as unknown as (
  prevState: Record<string, unknown> | null,
  formData: FormData,
) => Promise<Record<string, unknown>>;

export default function CreateDatasetForm() {
  const [isNavigating, setIsNavigating] = useState(false);
  const successToastShownRef = useRef(false);
  const [, startTransition] = useTransition();

  const toast = useToast();
  const router = useRouter();

  const onSuccess = useCallback(() => {
    if (!successToastShownRef.current) {
      toast.success("Successfully submitted dataset's metadata!");
      successToastShownRef.current = true;
    }
  }, [toast]);

  return (
    <PageContainer>
      <FormPage
        title={{ create: 'Dataset Creation', edit: 'Dataset Creation' }}
        subtitle={{
          create:
            'Provide the metadata that will identify and describe your dataset.',
        }}
        maxWidth="full"
        action={createDatasetAction}
        onSuccess={onSuccess}
      >
        {({ formAction, isPending, fieldError, state }) => {
          const isModalOpen =
            state?.type === 'success' &&
            'datasetId' in state &&
            !!state.datasetId;
          const isModalLoading = isPending || isNavigating;

          return (
            <>
              <Form action={formAction}>
                <FormSection title="Basic Information">
                  <FormFileUpload
                    name="image_file"
                    label="Cover Image"
                    error={fieldError('image_file')}
                    accept="image/jpg, image/jpeg, image/png"
                  />

                  <FormInput
                    name="title"
                    label="Title"
                    placeholder="Give the dataset a clear, descriptive name"
                    required
                    error={fieldError('title')}
                  />

                  <FormTextarea
                    name="abstract"
                    label="Abstract"
                    placeholder="Summarize the dataset's content and purpose in a few sentences"
                    required
                    error={fieldError('abstract')}
                  />

                  <FormTextarea
                    name="description"
                    label="Description"
                    placeholder="Describe how the data was collected, structured and can be used"
                    required
                    error={fieldError('description')}
                  />
                </FormSection>

                <FormSection title="Categorization">
                  <FormTagInput
                    name="keywords"
                    label="Keywords"
                    required
                    description="Minimum 3 keywords required"
                    error={fieldError('keywords')}
                    placeholder="Type a keyword and press Enter"
                  />
                </FormSection>

                <FormSection title="Ownership">
                  <FormListField<Owner>
                    name="owners"
                    label="Owners"
                    required
                    error={fieldError('owners')}
                    addLabel="Owner"
                    emptyText="No owners added yet."
                    renderItem={(o) =>
                      `${o.first_name} ${o.last_name}${
                        o.orcid_id ? ` - ${o.orcid_id}` : ''
                      }`
                    }
                    renderForm={({ onAdd, onCancel }) => (
                      <OwnerAddForm onAdd={onAdd} onCancel={onCancel} />
                    )}
                  />
                </FormSection>

                <FormSubmitButton isPending={isPending} label="Save Dataset" />
              </Form>

              <ConfirmationModal
                isOpen={isModalOpen}
                title="Dataset Upload"
                message={
                  isModalLoading
                    ? 'Redirecting, please wait...'
                    : 'Do you wish to proceed to the anonymization process?'
                }
                confirmLabel={isModalLoading ? 'Connecting...' : 'Continue now'}
                cancelLabel="Finish later"
                isLoading={isModalLoading}
                onConfirm={() => {
                  setIsNavigating(true);
                  if (
                    state?.type === 'success' &&
                    'datasetId' in state &&
                    state.datasetId
                  ) {
                    startTransition(() => {
                      router.push(`/datasets/${state.datasetId}/anonymization`);
                    });
                  }
                }}
                onCancel={() => {
                  setIsNavigating(true);
                  startTransition(() => {
                    router.push('/datasets?view=mine');
                  });
                }}
              />
            </>
          );
        }}
      </FormPage>
    </PageContainer>
  );
}
