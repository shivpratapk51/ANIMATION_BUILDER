import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";
import { CodeBlock } from "@/components/ui/code-block";
import axios from "axios";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Terminal,
  Loader2,
  Zap,
  CheckCircle2,
  FileCode2,
  Play
} from "lucide-react";
// IMPORT THE NEW BACKGROUND COMPONENT
import ParticleBackground from "./components/ParticleBackground"; 

function App() {
  const [code, setCode] = useState("");
  const [prompt, setPrompt] = useState("");
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("idle");
  const [isConnected, setIsConnected] = useState(false);
  const [simulationData, setSimulationData] = useState(null);

  const socketRef = useRef(null);
  const codeContainerRef = useRef(null);

  const navigate = useNavigate();

  useEffect(() => {
    socketRef.current = io("http://localhost:8000");

    socketRef.current.on("connect", () => {
      setIsConnected(true);
    });

    socketRef.current.on("code", (data) => {
      setCode((prev) => prev + data);
    });

    socketRef.current.on("disconnect", () => {
      setIsConnected(false);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (codeContainerRef.current) {
      codeContainerRef.current.scrollTop = codeContainerRef.current.scrollHeight;
    }
  }, [code]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const currentPrompt = prompt;
    setPrompt("");
    setCode("");
    setSimulationData(null);
    setStatus("generating");

    try {
      const nameResponse = await axios.post(
        "http://localhost:8080/v1/api/filename",
        { prompt: currentPrompt }
      );

      const generatedName = nameResponse.data.fileName;
      setFileName(`${generatedName}.html`);

      const response = await axios.post(
        "http://localhost:8080/v1/api/generate",
        {
          prompt: currentPrompt,
          fileName: generatedName,
        }
      );

      if (response.data) {
        setSimulationData(response.data);
        setStatus("completed");
      }
    } catch (error) {
      console.error("Error generating code:", error);
    }
  };

  const handleRunSimulation = () => {
    if (simulationData?.file?.outputPath) {
      navigate("/render", {
        state: {
          filePath: simulationData.file.outputPath,
          fileName: fileName
        }
      });
    } else {
      console.error("No output path available");
    }
  };

  return (
    <div className="min-h-screen w-full bg-neutral-950 text-neutral-200 selection:bg-indigo-500/30 font-sans relative overflow-hidden">
      
      {/* --- BACKGROUND ANIMATION LAYER START --- */}
      
      {/* 1. The Canvas Network Animation (Top layer of background) */}
      <ParticleBackground />

      {/* 2. The Breathing Gradient Blobs (Bottom layer of background) */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ 
            duration: 8, 
            repeat: Infinity,
            ease: "easeInOut" 
          }}
          className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/30 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 50, 0]
          }}
          transition={{ 
            duration: 10, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 1 
          }}
          className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/30 rounded-full blur-[120px]" 
        />
      </div>
      {/* --- BACKGROUND ANIMATION LAYER END --- */}


      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 lg:h-screen lg:flex lg:gap-8 lg:items-center">
        {/* LEFT COLUMN */}
        <motion.div
          className="lg:w-1/3 flex flex-col gap-6 mb-10 lg:mb-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium backdrop-blur-sm">
              <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"} shadow-[0_0_10px_rgba(0,255,0,0.3)]`} />
              {isConnected ? "Online" : "Connecting..."}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-neutral-200 to-neutral-500 bg-clip-text text-transparent drop-shadow-sm">
              PARALLAX
            </h1>
            <p className="text-neutral-400 text-lg leading-relaxed">
              Describe your concept and watch it come to live  in <span className="text-indigo-400 font-medium">real-time</span>.
            </p>
          </div>

          <div className="bg-neutral-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 shadow-2xl relative group">
            {/* Subtle glow effect on container hover */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-10 transition duration-500 blur"></div>
            
            <label className="block text-sm font-medium text-neutral-400 mb-2 relative">
              Your Prompt
            </label>
            <textarea
              className="w-full h-32 bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 text-neutral-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none placeholder:text-neutral-600 relative z-10"
              placeholder="e.g. Create a simulation of Simple Harmonic Motion..."
              onChange={(e) => setPrompt(e.target.value)}
              value={prompt}
            />

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerate}
              disabled={status === "generating" || (!prompt && status === "idle")}
              className={`mt-4 w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white transition-all shadow-lg relative z-10
                ${status === "generating"
                    ? "bg-neutral-800 cursor-not-allowed text-neutral-500"
                    : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500"
                }`}
            >
              {status === "generating" ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 fill-white/20" />
                  Create
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* RIGHT COLUMN */}
        <div className="lg:w-2/3 h-full max-h-[800px] flex flex-col relative">
          <AnimatePresence mode="wait">
            {/* IDLE STATE */}
            {status === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                transition={{ duration: 0.4 }}
                className="h-full flex flex-col items-center justify-center text-neutral-600"
              >
                <div className="w-24 h-24 bg-neutral-900/30 backdrop-blur-sm rounded-full flex items-center justify-center border border-neutral-800 mb-6 relative">
                  <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-pulse"></div>
                  <Zap className="w-10 h-10 text-neutral-600" />
                </div>
                <p className="text-xl font-medium text-neutral-500">
                  Waiting for instructions...
                </p>
              </motion.div>
            )}

            {/* ACTIVE STATE */}
            {status !== "idle" && (
              <motion.div
                key="active"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="flex flex-col h-full gap-4"
              >
                <div className="flex-1 bg-neutral-950/80 backdrop-blur-md border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col relative">
                  <div className="flex items-center justify-between px-4 py-3 bg-neutral-900/90 border-b border-neutral-800 flex-shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                    </div>
                    <div className="text-xs font-mono text-neutral-500 flex items-center gap-2">
                      <Terminal className="w-3 h-3" />
                      {fileName || "initializing..."}
                    </div>
                    <div className="w-10"></div>
                  </div>

                  <div ref={codeContainerRef} className="relative flex-1 bg-black/40 p-0 overflow-y-auto custom-scrollbar">
                    {code ? (
                      <CodeBlock language="html" filename={fileName} code={code} />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-neutral-500 gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                        <span className="text-xs font-mono tracking-widest uppercase opacity-70">
                          Doing magic..
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* SUCCESS / RESPONSE BLOCK */}
                <AnimatePresence>
                  {simulationData && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-neutral-900/60 backdrop-blur-xl border border-green-500/20 rounded-xl p-4 flex items-center justify-between gap-4 shadow-lg shadow-green-900/5 flex-shrink-0"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="mt-1 p-2 bg-green-500/10 border border-green-500/20 rounded-full">
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold text-green-100 text-sm">
                                {simulationData.message}
                            </h3>
                            <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                                <FileCode2 className="w-3 h-3" />
                                <span>{simulationData.file?.fileName}</span>
                            </div>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRunSimulation}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors shadow-lg shadow-green-900/20 border border-green-500/50"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Run Simulation
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default App;