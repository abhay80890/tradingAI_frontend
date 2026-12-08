"use client";

import { useRef, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Database,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type DocStatus = "ready" | "ingesting" | "failed";
type DocumentItem = {
  id: number;
  name: string;
  date: string;
  status: DocStatus;
};

// ─── Initial Data (Preserved) ────────────────────────────────────────────────
const INITIAL_DOCUMENTS: DocumentItem[] = [
  { id: 1, name: "MSFT_Q3_2026_Earnings_Call_Transcript.pdf", date: "2026-09-12", status: "ready" },
  { id: 2, name: "TSLA_Annual_Report_2025.pdf",               date: "2026-09-11", status: "ready" },
  { id: 3, name: "AAPL_Investor_Deck_v4.pdf",                 date: "2026-09-14", status: "ingesting" },
  { id: 4, name: "Corrupted_File_Upload.pdf",                 date: "2026-09-10", status: "failed" },
];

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
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const today = new Date().toISOString().slice(0, 10);
    const added: DocumentItem[] = Array.from(fileList).map((file, idx) => ({
      id: Date.now() + idx,
      name: file.name,
      date: today,
      status: "ingesting",
    }));
    setDocuments((prev) => [...added, ...prev]);
  };

  const handleDelete = (id: number) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="spatial-glass rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] font-medium text-[#20DDA0] mb-2">
            <Database className="h-3 w-3" />
            Qdrant RAG Vector Store
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7F6]">
            Documents Library
          </h2>
          <p className="text-xs sm:text-sm text-[#929B9D] mt-0.5">
            Upload private financial PDFs for the AI RAG Agent to index and query.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-xs font-mono text-[#F4F7F6] shrink-0">
          {documents.length} Indexed Files
        </div>
      </div>

      {/* Asymmetric Split: Upload Zone (5 cols) + Library Table (7 cols) */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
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
            addFiles(e.dataTransfer.files);
          }}
          className={`lg:col-span-5 spatial-glass-soft rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center transition-colors ${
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
            onChange={(e) => addFiles(e.target.files)}
          />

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

        {/* Document Library Table */}
        <div className="lg:col-span-7 spatial-glass rounded-2xl p-5 overflow-x-auto">
          <div className="mb-3 pb-3 border-b border-[rgba(244,247,246,0.08)]">
            <h3 className="text-base font-semibold text-[#F4F7F6]">Uploaded Documents</h3>
            <p className="text-xs text-[#929B9D]">
              Files currently managed in the vector database.
            </p>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                <TableHead className="text-[#929B9D]">Document Name</TableHead>
                <TableHead className="text-[#929B9D]">Upload Date</TableHead>
                <TableHead className="text-[#929B9D]">Status</TableHead>
                <TableHead className="text-right text-[#929B9D]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => {
                const badge = STATUS_BADGE[doc.status];
                return (
                  <TableRow key={doc.id} className="border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70">
                    <TableCell className="font-medium text-xs text-[#F4F7F6] flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#20DDA0] shrink-0" />
                      <span className="truncate max-w-[240px] sm:max-w-xs">{doc.name}</span>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-[#929B9D]">{doc.date}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${badge.classes}`}
                      >
                        {badge.icon}
                        {badge.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        aria-label={`Delete ${doc.name}`}
                        className="p-2 rounded-lg text-[#929B9D] hover:text-[#F06464] hover:bg-[#F06464]/15 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
