import Header from "@/components/pages/dataset/create/Header";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import TagAdder from "@/components/ui/inputFields/TagAdder";

export default function CreateDatasetForm() {
  return (
    <div className="">
      <Header />
      <form>
        <FormInputField
          name="title"
          label="Title *"
          error={false}
        />
        
        <FormInputField
          name="abstract"
          label="Abstract *"
          error={false}
          isTextArea={true}
        />
        
        <FormInputField
          name="description"
          label="Description *"
          error={false}
          isTextArea={true}
        />
        
        <TagAdder />
      </form>
    </div>
  )
}