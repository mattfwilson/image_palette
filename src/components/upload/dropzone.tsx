"use client";

import { useCallback, useEffect, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { ImagePlus, AlertCircle, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface DropzoneProps {
  onFileAccepted: (file: File) => void;
  compact?: boolean;
}

function formatRejectionReason(rejection: FileRejection): string {
  const { file, errors } = rejection;
  for (const err of errors) {
    if (err.code === "file-too-large") return `${file.name} exceeds the 10 MB limit`;
    if (err.code === "file-invalid-type") return `${file.name} is not a supported image format`;
  }
  return `${file.name} was rejected`;
}

export function Dropzone({ onFileAccepted, compact }: DropzoneProps) {
  const [rejections, setRejections] = useState<FileRejection[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) setRejections(fileRejections);
      if (acceptedFiles.length > 0) onFileAccepted(acceptedFiles[0]);
    },
    [onFileAccepted]
  );

  useEffect(() => {
    if (rejections.length === 0) return;
    const timer = setTimeout(() => setRejections([]), 6000);
    return () => clearTimeout(timer);
  }, [rejections]);

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } =
    useDropzone({
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
        "image/gif": [".gif"],
      },
      maxSize: 10 * 1024 * 1024,
      multiple: false,
      onDrop,
    });

  const baseClasses = compact
    ? "flex items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-3 cursor-pointer transition-colors"
    : "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed min-h-[200px] cursor-pointer transition-colors";

  const stateClasses =
    isDragActive && isDragReject
      ? "border-red-400 bg-red-50 dark:bg-red-950"
      : isDragActive && isDragAccept
        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950"
        : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600";

  return (
    <div className="flex flex-col gap-3">
      <div {...getRootProps({ className: `${baseClasses} ${stateClasses}` })}>
        <input {...getInputProps()} />
        {compact ? (
          <span className="text-sm text-muted-foreground">
            Drop a new image or click to replace
          </span>
        ) : isDragActive && isDragReject ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            Unsupported file type
          </p>
        ) : isDragActive && isDragAccept ? (
          <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">
            Drop to extract palette
          </p>
        ) : (
          <>
            <ImagePlus className="size-10 text-zinc-400" />
            <div className="flex flex-col items-center gap-1 text-center">
              <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
                Drop an image here
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                or click to browse · JPG, PNG, WebP, GIF up to 10 MB
              </p>
            </div>
          </>
        )}
      </div>

      {rejections.length > 0 && (
        <Alert variant="destructive" className="relative">
          <AlertCircle className="size-4" />
          <AlertDescription>
            {rejections.map((r, i) => (
              <p key={i}>{formatRejectionReason(r)}</p>
            ))}
          </AlertDescription>
          <button
            onClick={() => setRejections([])}
            className="absolute top-2 right-2 p-0.5 text-destructive/70 hover:text-destructive"
            aria-label="Dismiss"
          >
            <X className="size-4" />
          </button>
        </Alert>
      )}
    </div>
  );
}
