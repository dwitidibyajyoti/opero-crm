"use client";

import React, { useState, useRef } from "react";
import { Paperclip, Send, X, Loader2, File, Image as ImageIcon } from "lucide-react";
import { useUpload } from "@/lib/hooks/useUpload";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type ComposerAttachment = {
  type: string;
  value: string;
  meta: {
    fileName: string;
    mimeType: string;
    size: number;
  };
};

interface ActivityComposerProps {
  onSubmit: (data: { message: string; attachments: ComposerAttachment[] }) => Promise<void>;
  placeholder?: string;
  submitLabel?: string;
}

export function ActivityComposer({ onSubmit, placeholder = "Write a message...", submitLabel = "Send" }: ActivityComposerProps) {
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dragCounter = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isUploading, progress, upload } = useUpload();

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;
    setErrorMsg(null);

    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;

    // Enforce max 5 files validation
    if (attachments.length + files.length > 5) {
      setErrorMsg("Maximum 5 files can be attached per comment.");
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Enforce max 50MB size validation (50 * 1024 * 1024)
      if (file.size > 50 * 1024 * 1024) {
        setErrorMsg(`File "${file.name}" exceeds the 50MB limit.`);
        continue;
      }

      try {
        const result = await upload(file);
        
        // Determine type based on mimeType
        const isImg = file.type.startsWith("image/");
        const type = isImg ? "image" : "file";

        const newAttachment: ComposerAttachment = {
          type,
          value: result.url,
          meta: {
            fileName: result.fileName || file.name,
            mimeType: result.mimeType || file.type,
            size: result.size || file.size,
          },
        };

        setAttachments((prev) => [...prev, newAttachment]);
      } catch (err) {
        console.error("Failed to upload file:", err);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMsg(null);

    // Enforce max 5 files validation
    if (attachments.length + files.length > 5) {
      setErrorMsg("Maximum 5 files can be attached per comment.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Enforce max 50MB size validation (50 * 1024 * 1024)
      if (file.size > 50 * 1024 * 1024) {
        setErrorMsg(`File "${file.name}" exceeds the 50MB limit.`);
        continue;
      }

      try {
        const result = await upload(file);
        
        // Determine type based on mimeType
        const isImg = file.type.startsWith("image/");
        const type = isImg ? "image" : "file";

        const newAttachment: ComposerAttachment = {
          type,
          value: result.url,
          meta: {
            fileName: result.fileName || file.name,
            mimeType: result.mimeType || file.type,
            size: result.size || file.size,
          },
        };

        setAttachments((prev) => [...prev, newAttachment]);
      } catch (err) {
        console.error("Failed to upload file:", err);
      }
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
    setErrorMsg(null);
  };

  const handleSend = async () => {
    if (!message.trim() && attachments.length === 0) return;

    try {
      setIsSubmitting(true);
      await onSubmit({
        message: message.trim(),
        attachments,
      });
      setMessage("");
      setAttachments([]);
      setErrorMsg(null);
    } catch (err) {
      console.error("Failed to submit activity:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        "relative rounded-2xl border p-4 shadow-sm backdrop-blur-md transition-all duration-200",
        isDragging
          ? "border-sky-500 bg-sky-500/[0.02]"
          : "border-white/10 bg-white/[0.02]"
      )}
    >
      {/* Premium Glassmorphic Drag & Drop Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-500 bg-[#0A0D14]/85 backdrop-blur-md transition-all duration-200">
          <div className="flex flex-col items-center gap-3 animate-bounce">
            <div className="rounded-2xl bg-sky-500/10 p-4 border border-sky-500/20 shadow-lg shadow-sky-500/5">
              <Paperclip className="h-8 w-8 text-sky-400" />
            </div>
            <p className="text-sm font-semibold text-white">Drop your files here to upload</p>
            <p className="text-xs text-muted-foreground">Supports up to 5 files, maximum 50MB each</p>
          </div>
        </div>
      )}

      {/* Error Alert Message */}
      {errorMsg && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-300">
          <span className="font-medium">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-400 hover:text-rose-200 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {attachments.map((att, idx) => {
            const isImage = att.type === "image";

            return (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-2 pr-1.5 text-xs text-white/90"
              >
                {isImage ? (
                  <ImageIcon className="h-3.5 w-3.5 text-sky-400" />
                ) : (
                  <File className="h-3.5 w-3.5 text-emerald-400" />
                )}
                <span className="max-w-[120px] truncate font-medium">
                  {att.meta.fileName}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(idx)}
                  className="rounded-lg p-0.5 text-muted-foreground hover:bg-white/5 hover:text-white transition duration-150"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Uploading Status Overlay */}
      {isUploading && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs text-sky-300">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between font-medium mb-1">
              <span>Uploading attachment...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 transition-all duration-150" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Textarea */}
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full resize-none border-none bg-transparent p-2 pb-0 text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0 focus-visible:ring-offset-0"
      />

      <div className="flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex items-center gap-1.5">
          {/* File input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            multiple
          />
          <button
            type="button"
            disabled={isUploading || isSubmitting}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl p-2 text-white/50 hover:bg-white/5 hover:text-white transition duration-150 disabled:opacity-50 disabled:pointer-events-none"
            title="Attach Files"
          >
            <Paperclip className="h-4 w-4" />
          </button>
        </div>

        <Button
          onClick={handleSend}
          disabled={isUploading || isSubmitting || (!message.trim() && attachments.length === 0)}
          className="rounded-xl bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-2 h-9 px-4 text-xs font-semibold"
        >
          {isSubmitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
