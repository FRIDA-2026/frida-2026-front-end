import { useState } from "react";
import { AdderProps } from "../../../pages/datasets/create/ItemContainer";
import AdderShell from "./AdderShell";
import FormInputField from "../FormInputField";

export default function KeywordAdder({ items, setItems }: AdderProps<string>) {
  const [input, setInput] = useState<string>("");
  
  function save() {
    if (!input.trim()) return false;
    if (!items.includes(input)) setItems((prev) => [...prev, input]);
    setInput("");
    return true;
  }
  
  return (
    <AdderShell title="Keyword" onSave={save} onOpen={() => setInput("")}>
      <FormInputField
        name="keyword"
        label="Keyword"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        error={false}
      />
    </AdderShell>
  )
}