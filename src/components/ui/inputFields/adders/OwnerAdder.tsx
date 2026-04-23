import { useState } from "react";
import AdderShell from "./AdderShell";
import { AdderProps } from "../../../pages/datasets/create/ItemContainer";
import { Owner } from "@/models/dataset/Owner";
import FormInputField from "../FormInputField";

export default function OwnerAdder({ items, setItems }: AdderProps<Owner>) {
  const [input, setInput] = useState<Owner>({first_name: "", last_name: "", orcid_id: ""})
  
  function save() {
    const isDuplicate = items.some((o: Owner) => {
    if (input.orcid_id && o.orcid_id) {
      return o.orcid_id === input.orcid_id;
    }
      return o.first_name === input.first_name && o.last_name === input.last_name;
    });

    if (!isDuplicate) {
      setItems((prev: Owner[]) => [...prev, input]);
    }

    setInput({ first_name: "", last_name: "", orcid_id: "" });
    return true;
  }
  
  function update(key: keyof Owner, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setInput((i) => ({...i, [key]: e.target.value }))
  }
  
  return (
    <AdderShell title="Owner" onSave={save} onOpen={() => setInput({first_name: "", last_name: "", orcid_id: ""})}>
      <div className="flex flex-col gap-3">
        <FormInputField
          name="first_name"
          label="First name*"
          value={input.first_name}
          onChange={(e) => update("first_name", e)}
          error={false}
        />
        
        <FormInputField
          name="last_name"
          label="Last name*"
          value={input.last_name}
          onChange={(e) => update("last_name", e)}
          error={false}
        />
        
        <FormInputField
          name="orcid_id"
          label="ORCID ID"
          value={input.orcid_id}
          onChange={(e) => update("orcid_id", e)}
          error={false}
        />
      </div>
    </AdderShell>
  )
}