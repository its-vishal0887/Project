import React, { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "default",
});

const cleanMermaidChart = (diagram) => {
  if (typeof diagram !== "string" || !diagram.trim()) return "";

  let clean = diagram.replace(/\r\n/g, "\n").trim();

  if (!clean.startsWith("graph")) {
    clean = `graph TD\n${clean}`;
  }

  return clean;
};

const autoFixNodes = (diagram) => {
  let index = 0;
  const used = new Map();

  return diagram.replace(/\[(.*?)\]/g, (match, label) => {
    const key = label.trim();

    if (used.has(key)) {
      return used.get(key);
    }

    index++;
    const id = `N${index}`;
    const node = `${id}["${key}"]`;

    used.set(key, node);
    return node;
  });
};

const MermaidSetup = ({ diagram }) => {
  const containerRef = useRef(null);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;
      try {
        setRenderError(false);
        containerRef.current.innerHTML = "";
        const uniqueId = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const safeChart = autoFixNodes(cleanMermaidChart(diagram));
        const { svg } = await mermaid.render(uniqueId, safeChart);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch {
        setRenderError(true);
      }
    };
    renderDiagram();
  }, [diagram]);

  return (
    <div className="bg-white border rounded-lg p-4 overflow-x-auto">
      {renderError ? (
        <p className="text-sm text-amber-700">
          Unable to render diagram preview for this topic.
        </p>
      ) : (
        <div ref={containerRef} />
      )}
    </div>
  );
};

export default MermaidSetup;
