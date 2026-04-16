"use client";

import Header from "@/components/pages/dataset/create/Header";
import KeywordContainer from "@/components/pages/dataset/create/KeywordContainer";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import { useState } from "react";

export default function CreateDatasetForm() {
  const [keywords, setKeywords] = useState<string[]>([]);
  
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
        
        <KeywordContainer
          keywords={keywords}
          setKeywords={setKeywords}
        />
      </form>
    </div>
  )
}