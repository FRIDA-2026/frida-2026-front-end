"use client";

import Header from "@/components/pages/dataset/create/Header";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import ItemContainer from "@/components/pages/dataset/create/ItemContainer";
import KeywordAdder from "@/components/ui/inputFields/adders/KeywordAdder";
import OwnerAdder from "@/components/ui/inputFields/adders/OwnerAdder";
import { Owner } from "@/models/dataset/Owner";
import { useState } from "react";
import UploadFileInput from "../../../../components/ui/inputFields/UploadFileInput";

export default function CreateDatasetForm() {
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);


  return (
    <div className="flex flex-col gap-5">
      <Header />

      <UploadFileInput 
        label="Cover Image"
        file={coverImage}
        setFile={setCoverImage}
      />

      <form className="flex flex-col gap-8">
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
        
        <ItemContainer<string>
          title="Keywords"
          items={keywords}
          setItems={setKeywords}
          Adder={KeywordAdder}
          renderItems={(k) => <p>{k}</p>}
        />
        
        <ItemContainer<Owner>
          title="Owners"
          items={owners}
          setItems={setOwners}
          Adder={OwnerAdder}
          renderItems={(o) => <p>{o.first_name} {o.last_name} - {o.orcid_id}</p>}
        />
      </form>
    </div>
  )
}