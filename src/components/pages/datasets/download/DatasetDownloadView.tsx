import Header from "@/components/pages/datasets/create/Header";
import ItemContainer from "@/components/pages/datasets/create/ItemContainer";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import type { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";

type Props = {
  dataset: GetDatasetResponse;
  downloadHref: string;
};

export default function DatasetDownloadView({ dataset, downloadHref }: Props) {
  const owners = dataset.owners.map((owner) => {
    const fullName = [owner.first_name, owner.last_name].filter(Boolean).join(" ").trim();
    return owner.orcid_id ? `${fullName} - ${owner.orcid_id}` : fullName;
  });

  return (
    <div className="flex flex-col gap-5">
      <Header
        title="Dataset Download"
        description="Review the dataset metadata before downloading the processed file."
      />

      <form className="flex flex-col gap-8">
        <FormInputField name="title" label="Title *" error={false} value={dataset.title} disabled />

        <FormInputField
          name="abstract"
          label="Abstract *"
          error={false}
          isTextArea={true}
          value={dataset.abstract}
          disabled
        />

        <FormInputField
          name="description"
          label="Description *"
          error={false}
          isTextArea={true}
          value={dataset.description}
          disabled
        />

        <ItemContainer<string>
          title="Keywords *"
          items={dataset.keywords}
          renderItems={(keyword) => <p>{keyword}</p>}
          error={false}
          readOnly={true}
          itemLabel="Name"
          deleteLabel="Delete"
        />

        <ItemContainer<string>
          title="Owners *"
          items={owners}
          renderItems={(owner) => <p>{owner}</p>}
          error={false}
          readOnly={true}
          itemLabel="Name"
          deleteLabel="Delete"
        />

        <div className="flex justify-end">
          <a
            href={downloadHref}
            className="inline-flex items-center justify-center rounded-xl bg-[#005FC9] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#004EB5] hover:shadow-lg"
          >
            Download anonymized dataset
          </a>
        </div>
      </form>
    </div>
  );
}