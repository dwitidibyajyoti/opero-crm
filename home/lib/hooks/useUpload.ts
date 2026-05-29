import { useState } from "react";

export type UploadedAttachmentMeta = {
  fileName: string;
  mimeType: string;
  size: number;
};

export type UploadedAttachment = {
  url: string;
  mimeType: string;
  size: number;
  fileName: string;
};

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = (file: File): Promise<UploadedAttachment> => {
    return new Promise((resolve, reject) => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/activities/upload", true);

      // Track progress
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentage = Math.round((event.loaded / event.total) * 100);
          setProgress(percentage);
        }
      };

      xhr.onload = () => {
        setIsUploading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response as UploadedAttachment);
          } catch (err) {
            setError("Invalid server response");
            reject(new Error("Invalid server response"));
          }
        } else {
          let errorMessage = "Failed to upload file";
          try {
            const parsed = JSON.parse(xhr.responseText);
            errorMessage = parsed.message || errorMessage;
          } catch {}
          setError(errorMessage);
          reject(new Error(errorMessage));
        }
      };

      xhr.onerror = () => {
        setIsUploading(false);
        setError("Network error occurred");
        reject(new Error("Network error occurred"));
      };

      xhr.send(formData);
    });
  };

  const reset = () => {
    setIsUploading(false);
    setProgress(0);
    setError(null);
  };

  return {
    isUploading,
    progress,
    error,
    upload,
    reset,
  };
}
