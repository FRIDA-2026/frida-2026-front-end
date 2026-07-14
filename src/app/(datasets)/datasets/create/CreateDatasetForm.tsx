'use client';

import handleCreateDataset from '@/actions/datasets/handleCreateDataset';
import Header from '@/components/pages/datasets/create/Header';
import ItemContainer from '@/components/pages/datasets/create/ItemContainer';
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import KeywordAdder from '@/components/ui/inputFields/adders/KeywordAdder';
import OwnerAdder from '@/components/ui/inputFields/adders/OwnerAdder';
import FormInputField from '@/components/ui/inputFields/FormInputField';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { Owner } from '@/models/dataset/Owner';
import { useRouter } from 'next/navigation';
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import UploadFileInput from '../../../../components/ui/inputFields/UploadFileInput';

export default function CreateDatasetForm() {
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [state, formAction] = useActionState(handleCreateDataset, null);
  const [isPending, startTransition] = useTransition();
  const successToastShownRef = useRef(false);

  const [isNavigating, setIsNavigating] = useState(false);

  const toast = useToast();
  const router = useRouter();

  const isModalOpen =
    state?.type === 'success' && 'datasetId' in state && !!state.datasetId;

  const isModalLoading = isPending || isNavigating;

  useEffect(() => {
    if (state?.type === 'fail' && state?.error) {
      toast.error(state.error);
    }

    if (state?.type === 'success' && state?.datasetId) {
      if (!successToastShownRef.current) {
        toast.success("Successfully submitted dataset's metadata!");
        successToastShownRef.current = true;
      }
    }
  }, [state, toast]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Header />

      <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
        <UploadFileInput
          label="Cover Image"
          file={coverImage}
          setFile={setCoverImage}
          error={state?.type === 'fail' && !!state?.details?.image_file}
          errorDetails={
            state?.type === 'fail' && state?.details?.image_file
              ? state.details.image_file.errors[0]
              : undefined
          }
        />

        <FormInputField
          name="title"
          label="Title *"
          error={state?.type === 'fail' && !!state?.details?.title}
          errorDetails={
            state?.type === 'fail' && state?.details?.title
              ? state.details.title.errors[0]
              : undefined
          }
        />

        <FormInputField
          name="abstract"
          label="Abstract *"
          isTextArea={true}
          error={state?.type === 'fail' && !!state?.details?.abstract}
          errorDetails={
            state?.type === 'fail' && state?.details?.abstract
              ? state.details.abstract.errors[0]
              : undefined
          }
        />

        <FormInputField
          name="description"
          label="Description *"
          isTextArea={true}
          error={state?.type === 'fail' && !!state?.details?.description}
          errorDetails={
            state?.type === 'fail' && state?.details?.description
              ? state.details.description.errors[0]
              : undefined
          }
        />

        <ItemContainer<string>
          title="Keywords *"
          items={keywords}
          setItems={setKeywords}
          Adder={KeywordAdder}
          renderItems={(k) => <p>{k}</p>}
          error={state?.type === 'fail' && !!state?.details?.keywords}
          errorDetails={
            state?.type === 'fail' && state?.details?.keywords
              ? state.details.keywords.errors[0]
              : undefined
          }
        />
        <p className="text-xs text-muted-foreground -mt-4">
          Minimum 3 keywords required.
        </p>

        <input
          className="hidden"
          name="keywords"
          value={JSON.stringify(keywords)}
          readOnly
        />

        <ItemContainer<Owner>
          title="Owners *"
          items={owners}
          setItems={setOwners}
          Adder={OwnerAdder}
          renderItems={(o) => (
            <p>
              {o.first_name} {o.last_name} {o.orcid_id ? `- ${o.orcid_id}` : ''}
            </p>
          )}
          error={state?.type === 'fail' && !!state?.details?.owners}
          errorDetails={
            state?.type === 'fail' && state?.details?.owners
              ? state.details.owners.errors[0]
              : undefined
          }
        />

        <input
          className="hidden"
          name="owners"
          value={JSON.stringify(owners)}
          readOnly
        />

        <button
          type="submit"
          disabled={isPending}
          className="w-full hover:bg-brand-dark bg-brand text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:cursor-pointer ease-in-out duration-300"
        >
          {isPending ? 'Saving...' : 'Save Dataset'}
        </button>
      </form>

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
    </div>
  );
}
