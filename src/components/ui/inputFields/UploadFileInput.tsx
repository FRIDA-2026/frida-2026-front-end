import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
} from 'react';
import { useToast } from '../alerts/toastNotification/Toast';

interface UploadFileInputProps {
  label: string;
  file: File | null;
  setFile: Dispatch<SetStateAction<File | null>>;
  error: boolean;
  errorDetails?: string;
}

export default function UploadFileInput({
  label,
  file,
  setFile,
  error,
  errorDetails,
}: UploadFileInputProps) {
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
  const inputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File | null>(null);
  const toast = useToast();

  function handleCoverImage(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      const file = e.target.files[0];

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error('File size exceeds 5MB. Select a different image.');
        e.target.value = '';
        return;
      }

      lastFileRef.current = file;
      setFile(file);
    }
  }

  useEffect(() => {
    if (!file && lastFileRef.current) {
      setFile(lastFileRef.current);
    }
  }, [file, setFile]);

  const baseClasses =
    'flex w-full items-center cursor-pointer justify-center gap-3 h-44 rounded-lg ';
  const normalBorders = 'border border-input';
  const errorBorders = 'border border-destructive';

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
      <div className="relative">
        <button
          className={
            error ? baseClasses + errorBorders : baseClasses + normalBorders
          }
          type="button"
          onClick={() => inputRef.current?.click()}
        >
          <p className="text-muted-foreground font-semibold">
            {file
              ? file.name
              : 'Click to upload a cover image (jpg, jpeg or png).'}
          </p>
        </button>
        {file && (
          <button
            type="button"
            onClick={() => {
              setFile(null);
              lastFileRef.current = null;
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="absolute top-2 right-2 bg-destructive-bg text-destructive-text rounded-full w-7 h-7 flex items-center justify-center text-sm hover:bg-destructive/20 cursor-pointer"
            aria-label="Remove cover image"
          >
            ✕
          </button>
        )}
      </div>
      {error && errorDetails ? (
        <p className="text-destructive text-sm">{errorDetails}</p>
      ) : null}
    </div>
  );
}
