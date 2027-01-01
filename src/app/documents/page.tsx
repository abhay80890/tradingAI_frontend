"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Database,
  Download,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type DocStatus = "ready" | "ingesting" | "failed";
type DocumentItem = {
  id: string;
  name: string;
  date: string;
  status: DocStatus;
  fileSize?: number;
  hasFile?: boolean;
};

const WORKSPACE_DOCS_BASE = "/api/backend/v1/workspace/documents";

const STATUS_BADGE: Record<DocStatus, { label: string; classes: string; icon: React.ReactNode }> = {
  ready: {
    label: "Ready",
    classes: "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/30",
    icon: <CheckCircle2 className="w-3 h-3 mr-1" />,
  },
  ingesting: {
    label: "Ingesting",
    classes: "bg-[#35C9E8]/15 text-[#35C9E8] border border-[#35C9E8]/30",
    icon: <Loader2 className="w-3 h-3 mr-1 animate-spin" />,
  },
  failed: {
    label: "Failed",
    classes: "bg-[#F06464]/15 text-[#F06464] border border-[#F06464]/30",
    icon: <AlertCircle className="w-3 h-3 mr-1" />,
  },
};

export default function DocumentsWorkspace() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(WORKSPACE_DOCS_BASE, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || json.status !== "success") {
        throw new Error(json.message || "Failed to load documents.");
      }
      setDocuments(json.data);
    } catch (err) {
      setStatusMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Unable to load documents.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setStatusMessage(null);
    const today = new Date().toISOString().slice(0, 10);

    for (const file of Array.from(fileList)) {
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setDocuments((prev) => [
        { id: tempId, name: file.name, date: today, status: "ingesting", fileSize: file.size },
        ...prev,
      ]);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(WORKSPACE_DOCS_BASE, {
          method: "POST",
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || json.status !== "success") {
          throw new Error(json.message || `Failed to upload ${file.name}.`);
        }

        const saved: DocumentItem = json.data;
        setDocuments((prev) => prev.map((d) => (d.id === tempId ? saved : d)));
        setStatusMessage({ kind: "success", text: `Uploaded and saved "${saved.name}".` });
      } catch (err) {
        setDocuments((prev) =>
          prev.map((d) => (d.id === tempId ? { ...d, status: "failed" } : d))
        );
        setStatusMessage({
          kind: "error",
          text: err instanceof Error ? err.message : `Upload error for ${file.name}.`,
        });
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith("temp-")) {
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      return;
    }

    try {
      const res = await fetch(`${WORKSPACE_DOCS_BASE}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || json.status !== "success") {
        throw new Error(json.message || "Failed to delete document.");
      }
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    } catch (err) {
      setStatusMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="spatial-glass rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] font-medium text-[#20DDA0] mb-2">
            <Database className="h-3 w-3" />
            Vector Knowledge Base
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7F6]">
            Documents Library
          </h2>
          <p className="text-xs sm:text-sm text-[#929B9D] mt-0.5">
            Upload private financial PDFs persisted on the FastAPI backend for RAG indexing.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-xs font-mono text-[#F4F7F6] shrink-0">
          {isLoading
            ? "Loading..."
            : `${documents.filter((d) => d.status === "ready").length}/${documents.length} Ready`}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs border ${
            statusMessage.kind === "success"
              ? "bg-[#20DDA0]/15 border-[#20DDA0]/30 text-[#20DDA0]"
              : "bg-[#F06464]/15 border-[#F06464]/30 text-[#F06464]"
          }`}
        >
          {statusMessage.kind === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Split: Upload Zone (5 cols) + Library Table (7 cols) */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void uploadFiles(e.dataTransfer.files);
          }}
          className={`lg:col-span-5 min-w-0 spatial-glass-soft rounded-2xl border-2 border-dashed p-7 flex flex-col items-center justify-between text-center transition-colors ${
            isDragging
              ? "border-[#20DDA0] bg-[#20DDA0]/10"
              : "border-[rgba(244,247,246,0.16)] hover:border-[#20DDA0]/40"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            multiple
            className="hidden"
            onChange={(e) => void uploadFiles(e.target.files)}
          />

          <div className="flex flex-col items-center justify-center flex-1 py-4">
            <div className="h-14 w-14 rounded-2xl bg-[#20DDA0]/15 border border-[#20DDA0]/30 flex items-center justify-center mb-4">
              <UploadCloud className="h-7 w-7 text-[#20DDA0]" />
            </div>
            <h3 className="text-base font-semibold text-[#F4F7F6]">Drag &amp; Drop Documents</h3>
            <p className="text-xs text-[#929B9D] max-w-xs mt-1.5 leading-relaxed">
              Upload Annual Reports, Earnings Transcripts, or Investor Decks for AI synthesis. (PDF, max 50MB)
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913] transition-colors"
            >
              Select PDF Files
            </button>
          </div>

          <div className="w-full pt-4 mt-4 border-t border-[rgba(244,247,246,0.08)] flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono text-[#929B9D]">
            <span className="px-2 py-0.5 rounded bg-[#191F22]">pypdf Extraction</span>
            <span className="px-2 py-0.5 rounded bg-[#191F22]">750-Char Chunks</span>
            <span className="px-2 py-0.5 rounded bg-[#191F22] text-[#20DDA0]">Swarm RAG Ready</span>
          </div>
        </div>

        {/* Document Library Table */}
        <div className="lg:col-span-7 min-w-0 spatial-glass rounded-2xl p-5 overflow-x-auto">
          <div className="mb-3 pb-3 border-b border-[rgba(244,247,246,0.08)] flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#F4F7F6]">Uploaded Documents</h3>
              <p className="text-xs text-[#929B9D]">
                Files managed in the workspace library and disk storage.
              </p>
            </div>
            {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#20DDA0]" />}
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                <TableHead className="px-2 sm:px-4 text-[#929B9D]">Document</TableHead>
                <TableHead className="px-2 sm:px-4 text-[#929B9D] hidden sm:table-cell">Upload Date</TableHead>
                <TableHead className="px-2 sm:px-4 text-[#929B9D]">Status</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-xs text-[#929B9D] py-8">
                    {isLoading ? "Loading document library..." : "No documents uploaded yet."}
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => {
                  const badge = STATUS_BADGE[doc.status] ?? STATUS_BADGE.ready;
                  return (
                    <TableRow key={doc.id} className="border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70">
                      <TableCell className="px-2 sm:px-4 font-medium text-xs text-[#F4F7F6]">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-4 w-4 text-[#20DDA0] shrink-0" />
                          <div className="min-w-0">
                            <p className="truncate max-w-[125px] sm:max-w-xs">{doc.name}</p>
                            <p className="text-[10px] font-mono text-[#929B9D] sm:hidden">{doc.date}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-2 sm:px-4 text-xs font-mono text-[#929B9D] hidden sm:table-cell">{doc.date}</TableCell>
                      <TableCell className="px-2 sm:px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${badge.classes}`}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>
                      </TableCell>
                      <TableCell className="px-2 sm:px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {doc.hasFile && (
                            <a
                              href={`${WORKSPACE_DOCS_BASE}/${encodeURIComponent(doc.id)}/download`}
                              aria-label={`Download ${doc.name}`}
                              className="p-2 rounded-lg text-[#929B9D] hover:text-[#20DDA0] hover:bg-[#20DDA0]/15 transition-colors"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDelete(doc.id)}
                            aria-label={`Delete ${doc.name}`}
                            className="p-2 rounded-lg text-[#929B9D] hover:text-[#F06464] hover:bg-[#F06464]/15 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
