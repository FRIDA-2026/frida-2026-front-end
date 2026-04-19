import { ChangeEvent, Dispatch, SetStateAction, useRef, useState } from "react";

interface UploadFileInputProps {
  label: string
  file: File | null
  setFile: Dispatch<SetStateAction<File | null>>
}

export default function UploadFileInput({label, file, setFile}: UploadFileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  
  function handleCoverImage(e: ChangeEvent<HTMLInputElement>){
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  }

    return (
      <div className="flex flex-col gap-3">
        <p className="font-semibold">{label}</p>
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          name="image_file"
          accept="image/jpg, image/jpeg, image/png"
          onChange={handleCoverImage}
        />
        <button 
            className="flex items-center justify-center gap-3 border border-slate-400 h-44 rounded-lg"
            type="button"
            onClick={() => inputRef.current?.click()}
        >
            <p className="text-slate-400 font-semibold">
              {file ? file.name : "Click to upload a cover image."}
            </p>
        </button>
      </div>
    )
}