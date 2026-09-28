"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Search, CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function ResearchWorkspace() {
  const [symbol, setSymbol] = useState("MSFT");
  const [isGenerating, setIsGenerating] = useState(false);
  const [finalReport, setFinalReport] = useState<string | null>(null);
  
  // Track agent statuses dynamically
  const [timeline, setTimeline] = useState([
    { id: 1, name: "Market Research Agent", status: "pending" },
    { id: 2, name: "Financial Analysis Agent", status: "pending" },
    { id: 3, name: "Technical Analysis Agent", status: "pending" },
    { id: 4, name: "News & Sentiment Agent", status: "pending" },
    { id: 5, name: "RAG Document Agent", status: "pending" },
    { id: 6, name: "Risk Analysis Agent", status: "pending" },
    { id: 7, name: "Portfolio Planning Agent", status: "pending" },
    { id: 8, name: "Report Generation Agent", status: "pending" },
  ]);

  const handleAnalyze = async () => {
    if (!symbol) return;
    
    setIsGenerating(true);
    setFinalReport(null);
    
    // Set all to running for UI effect (since our backend currently runs synchronously)
    setTimeline(timeline.map(t => ({ ...t, status: "running" })));
    
    try {
      const response = await fetch("http://localhost:8000/api/v1/run-agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol })
      });
      
      const data = await response.json();
      
      if (data.status === "success") {
        setFinalReport(data.data.final_report);
        setTimeline(timeline.map(t => ({ ...t, status: "complete" })));
      } else {
        setTimeline(timeline.map(t => ({ ...t, status: "error" })));
        setFinalReport("An error occurred during report generation.");
      }
    } catch (error) {
      console.error(error);
      setTimeline(timeline.map(t => ({ ...t, status: "error" })));
      setFinalReport("Failed to connect to the backend server. Is FastAPI running on port 8000?");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">AI Research Workspace</h2>
          <p className="text-gray-500 dark:text-gray-400">Command the AI swarm to analyze any stock.</p>
        </div>
        <div className="flex w-full md:w-auto gap-2">
          <Input 
            placeholder="Enter Stock Symbol (e.g. AAPL)" 
            className="w-full md:w-64 bg-white dark:bg-zinc-900"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            disabled={isGenerating}
          />
          <Button 
            onClick={handleAnalyze}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
            Analyze
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Left Side: The Report (Spans 2 columns) */}
        <div className="md:col-span-2 space-y-4">
          
          <div className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-sm">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{symbol || "---"}</h1>
              <p className="text-gray-500 dark:text-gray-400">Analyzed Entity</p>
            </div>
            <div className="text-right">
              {isGenerating ? (
                <Loader2 className="h-6 w-6 animate-spin text-blue-500 ml-auto" />
              ) : (
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 border-none">
                  AI Generated
                </Badge>
              )}
            </div>
          </div>

          <Tabs defaultValue="report" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="report">AI Summary Report</TabsTrigger>
              <TabsTrigger value="financials">Raw Financials</TabsTrigger>
              <TabsTrigger value="news">News & Sentiment</TabsTrigger>
            </TabsList>
            
            <TabsContent value="report" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Final Investment Report</CardTitle>
                  <CardDescription>Generated by Agent #8</CardDescription>
                </CardHeader>
                <CardContent className="max-w-none">
                  {isGenerating ? (
                    <div className="h-64 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-lg">
                      <Loader2 className="h-8 w-8 animate-spin mb-4 text-blue-500" />
                      <p>The AI swarm is currently generating this report...</p>
                      <p className="text-sm">Wait for all agents to finish.</p>
                    </div>
                  ) : finalReport ? (
                    <div className="prose dark:prose-invert w-full max-w-full">
                      <ReactMarkdown>{finalReport}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-lg">
                      <p>Enter a symbol and click Analyze to begin.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="financials" className="mt-4">
              <Card>
                <CardContent className="p-6">
                  <p className="text-gray-500 dark:text-gray-400">Financial tables will render here.</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="news" className="mt-4">
              <Card>
                <CardContent className="p-6">
                  <p className="text-gray-500 dark:text-gray-400">Recent news articles will render here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Side: Agent Timeline */}
        <div className="md:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Swarm Status
                {isGenerating && (
                  <Badge variant="outline" className="ml-auto bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    Running
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>Live LangGraph Execution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timeline.map((agent, index) => (
                  <div key={agent.id} className="flex gap-4">
                    {/* Status Icon & Line */}
                    <div className="flex flex-col items-center">
                      <div className="z-10 bg-white dark:bg-zinc-950 rounded-full">
                        {agent.status === "complete" ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500 bg-white dark:bg-zinc-950" />
                        ) : agent.status === "running" ? (
                          <Loader2 className="h-5 w-5 animate-spin text-blue-500 bg-white dark:bg-zinc-950" />
                        ) : agent.status === "error" ? (
                          <AlertCircle className="h-5 w-5 text-red-500 bg-white dark:bg-zinc-950" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-300 dark:text-zinc-700 bg-white dark:bg-zinc-950" />
                        )}
                      </div>
                      {/* Connecting Line */}
                      {index < timeline.length - 1 && (
                        <div className={`w-0.5 h-full my-1 ${
                          agent.status === "complete" ? "bg-green-500" : "bg-gray-200 dark:bg-zinc-800"
                        }`} />
                      )}
                    </div>
                    
                    {/* Agent Details */}
                    <div className="pb-4">
                      <p className={`text-sm font-medium ${
                        agent.status === "pending" ? "text-gray-500 dark:text-gray-400" : "text-gray-900 dark:text-white"
                      }`}>
                        {agent.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {agent.status === "complete" ? "Completed" : 
                         agent.status === "running" ? "Analyzing data..." : "Waiting..."}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
