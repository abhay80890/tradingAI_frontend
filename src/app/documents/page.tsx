"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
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
    classes: "bg-[#34d399]/18 text-[#6ee7b7] border border-[#34d399]/35",
    icon: <CheckCircle2 className="w-3 h-3 mr-1" />,
  },
  ingesting: {
    label: "Ingesting",
    classes: "bg-[#e8945a]/18 text-[#f6b88e] border border-[#e8945a]/35",
    icon: <Loader2 className="w-3 h-3 mr-1 animate-spin" />,
  },
  failed: {
    label: "Failed",
    classes: "bg-[#f87171]/18 text-[#fca5a5] border border-[#f87171]/35",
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
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4 pb-8"
    >
      {/* Header */}
      <div className="spatial-glass rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-medium text-[#6ee7b7] mb-2">
            <Database className="h-3 w-3" />
            Qdrant RAG Vector Store
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Documents Library
          </h2>
          <p className="text-xs sm:text-sm text-white/65 mt-0.5">
            Upload private financial PDFs for the AI RAG Agent to index and query.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-black/25 border border-white/12 text-xs font-mono text-white/80 shrink-0">
          {documents.length} Indexed Files
        </div>
      </div>

      {/* Asymmetric Split: Upload Zone (5 cols) + Library Table (7 cols) */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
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
          className={`lg:col-span-5 spatial-glass-soft rounded-[26px] border-2 border-dashed p-8 flex flex-col items-center justify-center text-center transition-all ${
            isDragging
              ? "border-[#34d399] bg-[#34d399]/15"
              : "border-white/25 hover:border-white/40"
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

          <div className="h-16 w-16 rounded-2xl bg-[#34d399]/18 border border-[#34d399]/35 flex items-center justify-center mb-4">
            <UploadCloud className="h-8 w-8 text-[#34d399]" />
          </div>
          <h3 className="text-base font-semibold text-white">Drag &amp; Drop Documents</h3>
          <p className="text-xs text-white/60 max-w-xs mt-1.5 leading-relaxed">
            Upload Annual Reports, Earnings Transcripts, or Investor Decks for AI synthesis. (PDF, max 50MB)
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 px-5 py-2.5 rounded-2xl text-xs font-semibold bg-[#34d399] hover:bg-[#6ee7b7] text-[#0f241c] transition-colors shadow-[0_8px_20px_rgba(52,211,153,0.22)]"
          >
            Select PDF Files
          </button>
        </div>

        {/* Document Library Table */}
        <div className="lg:col-span-7 spatial-glass rounded-[26px] p-5 overflow-x-auto">
          <div className="mb-3 pb-3 border-b border-white/15">
            <h3 className="text-base font-semibold text-white">Uploaded Documents</h3>
            <p className="text-xs text-white/55">
              Files currently managed in the vector database.
            </p>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-white/15 hover:bg-transparent">
                <TableHead className="text-white/60">Document Name</TableHead>
                <TableHead className="text-white/60">Upload Date</TableHead>
                <TableHead className="text-white/60">Status</TableHead>
                <TableHead className="text-right text-white/60">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => {
                const badge = STATUS_BADGE[doc.status];
                return (
                  <TableRow key={doc.id} className="border-white/10 hover:bg-white/8">
                    <TableCell className="font-medium text-xs text-white flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#34d399] shrink-0" />
                      <span className="truncate max-w-[240px] sm:max-w-xs">{doc.name}</span>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-white/60">{doc.date}</TableCell>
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
                        className="p-2 rounded-xl text-white/55 hover:text-[#fca5a5] hover:bg-[#f87171]/15 transition-colors"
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
    </motion.div>
  );
}
