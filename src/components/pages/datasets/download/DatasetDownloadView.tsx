import Header from "@/components/pages/datasets/create/Header";
import ItemContainer from "@/components/pages/datasets/create/ItemContainer";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import type { GetDatasetResponse } from "@/models/dataset/GetDatasetResponse";

type Props = {
  dataset: GetDatasetResponse;
};

function formatAnonymizationMethod(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function resolveAnonymizationMethod(dataset: GetDatasetResponse) {
  if (typeof dataset.anonymization_algorithm === "string" && dataset.anonymization_algorithm.trim()) {
    return formatAnonymizationMethod(dataset.anonymization_algorithm);
  }

  return "Not informed";
}

export default function DatasetDownloadView({ dataset }: Props) {
  const owners = dataset.owners.map((owner) => {
    const fullName = [owner.first_name, owner.last_name].filter(Boolean).join(" ").trim();
    return owner.orcid_id ? `${fullName} - ${owner.orcid_id}` : fullName;
  });

  const anonymizationMethod = resolveAnonymizationMethod(dataset);

  const downloadHref = `/api/datasets/${dataset.id}/download`;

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

        <FormInputField
          name="anonymization-method"
          label="Anonymization method *"
          error={false}
          value={anonymizationMethod}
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

        <div>
          <a
            href={downloadHref}
            download
            className="flex w-full items-center justify-center rounded-lg bg-[#005FC9] px-4 py-3 font-bold text-white shadow-md transition-colors duration-300 ease-in-out hover:cursor-pointer hover:bg-[#004EB5]"
          >
            Download anonymized dataset
          </a>
        </div>
      </form>
    </div>
  );
}