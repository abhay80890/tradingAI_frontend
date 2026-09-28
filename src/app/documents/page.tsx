"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UploadCloud, FileText, Trash2, CheckCircle2, Loader2, AlertCircle } from "lucide-react";

// Mock Data
const DOCUMENTS = [
  { id: 1, name: "MSFT_Q3_2026_Earnings_Call_Transcript.pdf", date: "2026-09-12", status: "ready" },
  { id: 2, name: "TSLA_Annual_Report_2025.pdf", date: "2026-09-11", status: "ready" },
  { id: 3, name: "AAPL_Investor_Deck_v4.pdf", date: "2026-09-14", status: "ingesting" },
  { id: 4, name: "Corrupted_File_Upload.pdf", date: "2026-09-10", status: "failed" },
];

export default function DocumentsWorkspace() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Documents Library</h2>
        <p className="text-gray-500 dark:text-gray-400">Upload private PDFs for the AI RAG Agent to analyze.</p>
      </div>

      {/* Upload Zone */}
      <Card className="border-dashed border-2 border-gray-300 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-900/50">
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="h-16 w-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
            <UploadCloud className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Drag & Drop Documents</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mt-1">
              Upload Annual Reports, Investor Decks, or any financial PDFs you want the AI to read. (Max 50MB)
            </p>
          </div>
          <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white">
            Select Files
          </Button>
        </CardContent>
      </Card>

      {/* Document Library Table */}
      <Card>
        <CardHeader>
          <CardTitle>Uploaded Documents</CardTitle>
          <CardDescription>Manage the files currently available in the AI's vector database.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[400px]">Document Name</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DOCUMENTS.map((doc) => (
                <TableRow key={doc.id}>
                  
                  {/* Name */}
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-400" />
                    {doc.name}
                  </TableCell>
                  
                  {/* Date */}
                  <TableCell className="text-gray-500">{doc.date}</TableCell>
                  
                  {/* Status Badge */}
                  <TableCell>
                    {doc.status === "ready" && (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 border-none">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Ready
                      </Badge>
                    )}
                    {doc.status === "ingesting" && (
                      <Badge variant="outline" className="text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-800">
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" /> Ingesting
                      </Badge>
                    )}
                    {doc.status === "failed" && (
                      <Badge variant="destructive">
                        <AlertCircle className="w-3 h-3 mr-1" /> Failed
                      </Badge>
                    )}
                  </TableCell>
                  
                  {/* Action */}
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                  
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

    </div>
  );
}
