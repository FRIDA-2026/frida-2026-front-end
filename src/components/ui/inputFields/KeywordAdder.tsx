"use client";

import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";
import FormInputField from "./FormInputField";

interface KeywordAdderProps {
  keywords: string[]
  setTagList:  Dispatch<SetStateAction<string[]>>
}

export default function KeywordAdder({ keywords, setTagList }: KeywordAdderProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [userInput, setUserInput] = useState<string>("");
  
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setUserInput(value);
  }
  
  function handleSaveTag(newKeyword: string) {
    if (keywords.includes(newKeyword)) { 
      setIsOpen(false);
      setUserInput("")
      return 
    }
    
    setTagList((prev) => [...prev, newKeyword]);
    setUserInput("");
    setIsOpen(false);
  }
  
  return (
    <div className="flex flex-col ">
      <button
        type="button" onClick={() => setIsOpen(true)}
        className="rounded-sm text-white bg-[#005FC9] py-3 px-4 font-bold cursor-pointer"
      >+ Add Keyword</button>
      
      {isOpen && (
        // Add Tag pop up
        <div className="fixed inset-0 flex items-center justify-center ">
          <div className="flex flex-col gap-3 px-6 bg-white border border-slate-300 rounded-sm w-[90vw] sm:w-[70vw] md:w-1/2 lg:w-1/3">
            
            <div className="flex border-b py-5">
              <h1 className="font-semibold text-lg">Add Keyword</h1>
              <button type="button" className="ml-auto cursor-pointer" onClick={() => setIsOpen(false)}>x</button>
            </div>
            
            <div className="py-5">
              <FormInputField
                name="tag"
                label="Keyword"
                value={userInput}
                onChange={handleChange}
                error={false}
              />
            </div>
            
            <div className="flex border-t py-5">
              <div className="flex ml-auto gap-5">
                <button type="button" onClick={() => setIsOpen(false)} className="py-3 px-4 border border-slate-300 rounded-sm cursor-pointer">Cancel</button>
                <button type="button" onClick={() => handleSaveTag(userInput)} className="py-3 px-4 rounded-sm bg-[#005FC9] text-white cursor-pointer">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}