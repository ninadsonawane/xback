import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

interface Persona {
  id: string;
  name: string;
  context: string;
  style: string;
  domains: string[];
}

interface ApiKeyStatus {
  configured: boolean;
  valid: boolean;
}

const Popup: React.FC = () => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>({
    configured: false,
    valid: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Get personas
      const response = await chrome.runtime.sendMessage({
        type: "GET_PERSONAS",
      });
      setPersonas(response.personas || []);

      // Check API key status
      const { apiKey } = await chrome.storage.local.get("apiKey");
      setApiKeyStatus({
        configured: !!apiKey,
        valid: !!apiKey,
      });
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const openOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  if (loading) {
    return (
      <div style={{ padding: "16px", textAlign: "center" }}>
        <div style={{ fontSize: "14px", color: "#666" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: "16px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "16px",
          borderBottom: "1px solid #e1e8ed",
          paddingBottom: "12px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "18px",
            fontWeight: "600",
            color: "#1da1f2",
          }}
        >
          xback
        </h1>
        <div
          style={{
            marginLeft: "auto",
            fontSize: "12px",
            color: apiKeyStatus.configured ? "#27ae60" : "#e74c3c",
          }}
        >
          {apiKeyStatus.configured ? "✓ Configured" : "⚠ Not configured"}
        </div>
      </div>

      <div style={{ marginBottom: "16px" }}>
        <h3
          style={{
            margin: "0 0 8px 0",
            fontSize: "14px",
            fontWeight: "500",
            color: "#333",
          }}
        >
          Current Persona
        </h3>
        {personas.length > 0 ? (
          <div
            style={{
              padding: "8px",
              background: "#f8f9fa",
              border: "1px solid #e1e8ed",
              borderRadius: "4px",
              fontSize: "13px",
            }}
          >
            <div style={{ fontWeight: "500", marginBottom: "4px" }}>
              {personas[0].name}
            </div>
            <div style={{ color: "#666", marginBottom: "4px" }}>
              {personas[0].context}
            </div>
            <div style={{ color: "#666", fontSize: "12px" }}>
              Style: {personas[0].style}
            </div>
          </div>
        ) : (
          <div style={{ color: "#666", fontSize: "13px" }}>
            No persona configured
          </div>
        )}
      </div>

      <div style={{ marginBottom: "16px" }}>
        <h3
          style={{
            margin: "0 0 8px 0",
            fontSize: "14px",
            fontWeight: "500",
            color: "#333",
          }}
        >
          How to use
        </h3>
        <div style={{ fontSize: "13px", color: "#666", lineHeight: "1.4" }}>
          <div style={{ marginBottom: "4px" }}>1. Go to X/Twitter</div>
          <div style={{ marginBottom: "4px" }}>2. Click reply on any tweet</div>
          <div>3. Choose from 3 AI-generated suggestions</div>
        </div>
      </div>

      <button
        onClick={openOptions}
        style={{
          width: "100%",
          padding: "8px 16px",
          background: "#1da1f2",
          color: "white",
          border: "none",
          borderRadius: "4px",
          fontSize: "14px",
          cursor: "pointer",
          fontWeight: "500",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = "#1a91da";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = "#1da1f2";
        }}
      >
        Configure Settings
      </button>

      {!apiKeyStatus.configured && (
        <div
          style={{
            marginTop: "12px",
            padding: "8px",
            background: "#fff3cd",
            border: "1px solid #ffeaa7",
            borderRadius: "4px",
            fontSize: "12px",
            color: "#856404",
          }}
        >
          ⚠️ Please configure your OpenAI API key in settings to use xback.
        </div>
      )}
    </div>
  );
};

// Render the popup
const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
