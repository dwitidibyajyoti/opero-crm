import React from "react";
import { FileText, Image as ImageIcon, Download, Trash2, Globe, File, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

export type Attachment = {
  id?: string;
  type: string; // file, image, document, link, text
  value: string; // url or text content
  meta?: {
    fileName?: string;
    mimeType?: string;
    size?: number;
  } | any;
};

interface AttachmentRendererProps {
  attachments: Attachment[];
  onDelete?: (id: string) => Promise<void>;
  isDeleting?: string | null; // attachment ID currently deleting
}

export function AttachmentRenderer({ attachments, onDelete, isDeleting }: AttachmentRendererProps) {
  if (!attachments || attachments.length === 0) return null;

  const handleDownload = async (e: React.MouseEvent, url: string, fileName: string) => {
    e.preventDefault();
    e.stopPropagation();

    // If it's a cross-origin absolute URL, do not fetch via JavaScript to avoid CORS/TypeError exceptions.
    // Instead, trigger a native browser download directly via anchor tag redirection.
    const isCrossOrigin = url.startsWith("http") && !url.includes(window.location.host);

    if (isCrossOrigin) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.download = fileName || "attachment";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName || "attachment";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Failed to download file:", err);
      // fallback
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.download = fileName || "attachment";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType?: string) => {
    if (!mimeType) return File;
    const mt = mimeType.toLowerCase();
    if (mt.includes("pdf")) return FileText;
    if (mt.includes("image")) return ImageIcon;
    if (mt.includes("word") || mt.includes("document") || mt.includes("text")) return FileText;
    return File;
  };

  return (
    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
      {attachments.map((att) => {
        const isImage = att.type === "image" || (att.meta?.mimeType && att.meta.mimeType.toLowerCase().startsWith("image/"));
        const isLink = att.type === "link";
        const Icon = getFileIcon(att.meta?.mimeType);

        return (
          <div
            key={att.id || att.value}
            className={cn(
              "group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-3 transition duration-200 hover:border-white/20 hover:bg-white/[0.06] flex items-center gap-3",
              isDeleting === att.id ? "opacity-45 pointer-events-none" : ""
            )}
          >
            {isImage ? (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-black/20 flex items-center justify-center border border-white/5">
                <img
                  src={att.value}
                  alt={att.meta?.fileName || "Attachment Image"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <ImageIcon className="absolute h-5 w-5 text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
              </div>
            ) : isLink ? (
              <div className="h-10 w-10 shrink-0 rounded-lg bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                <Globe className="h-5 w-5 text-sky-400" />
              </div>
            ) : (
              <div className="h-10 w-10 shrink-0 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Icon className="h-5 w-5 text-emerald-400" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-white/95 group-hover:text-sky-400 transition-colors">
                {att.meta?.fileName || att.value}
              </span>
              <span className="block text-xs text-muted-foreground mt-0.5">
                {isLink ? "External URL" : att.meta?.mimeType || "File Attachment"}
                {att.meta?.size ? ` • ${formatSize(att.meta.size)}` : ""}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 ml-auto opacity-60 group-hover:opacity-100 transition-opacity">
              {isLink ? (
                <a
                  href={att.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-sky-500/10 hover:text-sky-400 text-white/80 transition duration-150"
                  title="Open Link"
                >
                  <Eye className="h-4 w-4" />
                </a>
              ) : (
                <a
                  href={att.value}
                  onClick={(e) => handleDownload(e, att.value, att.meta?.fileName || "attachment")}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 text-white/80 transition duration-150 cursor-pointer"
                  title="Download File"
                >
                  <Download className="h-4 w-4" />
                </a>
              )}

              {onDelete && att.id && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDelete(att.id!);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 text-white/80 transition duration-150"
                  title="Delete Attachment"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
