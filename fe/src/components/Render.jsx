import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw, ExternalLink, ShieldCheck } from "lucide-react";
import { useState, useRef } from "react";

const Render = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const iframeRef = useRef(null);
  const [key, setKey] = useState(0);

  const { filePath, fileName } = location.state || {};

  // Construct the URL for your backend proxy
  const renderUrl = filePath
    ? `http://localhost:8080/renderFile?url=${encodeURIComponent(filePath)}`
    : "";

  if (!filePath) {
    return (
      <div className="h-screen w-full bg-neutral-950 flex items-center justify-center text-neutral-400">
        <div className="text-center">
          <p>No file path provided to render.</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 text-indigo-400 hover:underline"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleReload = () => {
    setKey((prev) => prev + 1);
  };

  const handleOpenNewTab = () => {
    window.open(renderUrl, "_blank");
  };

  return (
    // FIX 1: Use h-screen and overflow-hidden to lock to viewport size
    <div className="h-screen w-full bg-neutral-950 text-neutral-200 font-sans flex flex-col overflow-hidden relative">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]" />
      </div>

      {/* Header - flex-none ensures it keeps its size */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex-none relative z-10 flex items-center justify-between px-6 py-4 bg-neutral-900/80 backdrop-blur border-b border-neutral-800"
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-neutral-800 rounded-lg transition-colors text-neutral-400 hover:text-white group"
            title="Back to Editor"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-white">
              {fileName || "Simulation"}
            </h1>
            <div className="flex items-center gap-1 text-xs text-green-500">
              <ShieldCheck className="w-3 h-3" />
              <span>Live Preview</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReload}
            className="p-2 hover:bg-neutral-800 rounded-lg transition-colors text-neutral-400 hover:text-white"
            title="Reload Simulation"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            onClick={handleOpenNewTab}
            className="p-2 hover:bg-neutral-800 rounded-lg transition-colors text-neutral-400 hover:text-white"
            title="Open in New Tab"
          >
            <ExternalLink className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* 
         FIX 2: Motion div gets flex-1 and h-full to occupy ALL remaining space.
         Added flex flex-col so the child can use h-full effectively.
      */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex-1 flex flex-col relative z-10 p-4 overflow-hidden"
      >
        {/* FIX 3: Inner container explicitly set to h-full */}
        <div className="flex-1 w-full h-full bg-white rounded-xl overflow-hidden shadow-2xl border border-neutral-800 relative">
          <iframe
            key={key}
            ref={iframeRef}
            title="Simulation Preview"
            src={renderUrl}
            className="w-full h-full border-0 bg-white block" // Added block to remove inline spacing
            allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi; clipboard-read; clipboard-write;"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Render;