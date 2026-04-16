import KeywordAdder from "@/components/ui/inputFields/KeywordAdder";
import { Dispatch, SetStateAction } from "react";

interface KeywordContainerProps {
  keywords: string[]
  setKeywords: Dispatch<SetStateAction<string[]>>
}

export default function KeywordContainer({ keywords, setKeywords }: KeywordContainerProps) {
  function removeKeywordByIndex(target: number) {
    setKeywords((prev) =>
      prev.filter((value, index) => index !== target)
    );
  };
  
  return (
    <div className="flex flex-col rounded-2xl border border-slate-400 p-6 gap-5">
      <p className="font-semibold bg-slate-200 rounded-t-2xl -mx-6 -mt-6 px-6 py-5">Keywords</p>
      
      <div className="ml-auto">
        <KeywordAdder
          keywords={keywords}
          setTagList={setKeywords}
        />
      </div>
      
      <div className="flex flex-col gap-4 px-1">
        <div className="flex font-bold px-2">
          <p>Name</p>
          <p className="ml-auto">Delete</p>
        </div>
        
        <div className="flex flex-col">
          {keywords.map((keyword, index) => (
            <div key={index} className={index % 2 === 0 ? "bg-slate-200 px-3 py-2 rounded-md flex" : "px-3 py-3 rounded-md flex"}>
              <p>{keyword}</p>
              <p className="ml-auto pr-4 cursor-pointer" onClick={() => removeKeywordByIndex(index)}>x</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    
  )
}