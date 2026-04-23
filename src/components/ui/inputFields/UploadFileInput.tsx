import { ChangeEvent, Dispatch, SetStateAction, useEffect, useRef } from "react";

interface UploadFileInputProps {
  label: string;
  file: File | null;
  setFile: Dispatch<SetStateAction<File | null>>;
  error: boolean;
  errorDetails?: string;
}

export default function UploadFileInput({ label, file, setFile, error, errorDetails }: UploadFileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File | null>(null); 

  function handleCoverImage(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      lastFileRef.current = e.target.files[0]; 
      setFile(e.target.files[0]);
    }
  }

  useEffect(() => {
    if (!file && lastFileRef.current) {
      setFile(lastFileRef.current);
    }
  }, [file, setFile]);

  const baseClasses = "flex items-center cursor-pointer justify-center gap-3 h-44 rounded-lg ";
  const normalBorders = "border border-slate-400";
  const errorBorders = "border border-red-500";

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
        className={error ? baseClasses + errorBorders : baseClasses + normalBorders}
        type="button"
        onClick={() => inputRef.current?.click()}
      >
        <p className="text-slate-400 font-semibold">
          {file ? file.name : "Click to upload a cover image (jpg, jpeg or png)."}
        </p>
      </button>
      {error && errorDetails ? (
        <p className="text-red-500 text-sm">{errorDetails}</p>
      ) : null}
    </div>
  );
}