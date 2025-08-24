import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

interface Persona {
  id: string;
  name: string;
  context: string;
  style: string;
  domains: string[];
}

const Options: React.FC = () => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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

      // Get API key
      const { apiKey: storedApiKey } = await chrome.storage.local.get("apiKey");
      setApiKey(storedApiKey || "");
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveApiKey = async () => {
    setSaving(true);
    setMessage(null);

    try {
      await chrome.runtime.sendMessage({
        type: "SAVE_API_KEY",
        apiKey,
      });
      setMessage({ type: "success", text: "API key saved successfully!" });
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save API key" });
    } finally {
      setSaving(false);
    }
  };

  const savePersona = async (persona: Persona) => {
    setSaving(true);
    setMessage(null);

    try {
      await chrome.runtime.sendMessage({
        type: "SAVE_PERSONA",
        persona,
      });
      setMessage({ type: "success", text: "Persona saved successfully!" });

      // Reload personas
      const response = await chrome.runtime.sendMessage({
        type: "GET_PERSONAS",
      });
      setPersonas(response.personas || []);
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save persona" });
    } finally {
      setSaving(false);
    }
  };

  const updatePersona = (
    index: number,
    field: keyof Persona,
    value: string | string[]
  ) => {
    const updatedPersonas = [...personas];
    updatedPersonas[index] = {
      ...updatedPersonas[index],
      [field]: value,
    };
    setPersonas(updatedPersonas);
  };

  const addPersona = () => {
    const newPersona: Persona = {
      id: `persona_${Date.now()}`,
      name: "New Persona",
      context: "Knowledge worker and researcher",
      style: "Professional but approachable",
      domains: ["technology", "research"],
    };
    setPersonas([...personas, newPersona]);
  };

  const removePersona = (index: number) => {
    const updatedPersonas = personas.filter((_, i) => i !== index);
    setPersonas(updatedPersonas);
  };

  if (loading) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <div style={{ fontSize: "16px", color: "#666" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "24px",
          borderBottom: "2px solid #1da1f2",
          paddingBottom: "16px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "24px",
            fontWeight: "600",
            color: "#1da1f2",
          }}
        >
          xback Settings
        </h1>
      </div>

      {message && (
        <div
          style={{
            padding: "12px",
            marginBottom: "20px",
            background: message.type === "success" ? "#d4edda" : "#f8d7da",
            border: `1px solid ${message.type === "success" ? "#c3e6cb" : "#f5c6cb"}`,
            borderRadius: "4px",
            color: message.type === "success" ? "#155724" : "#721c24",
          }}
        >
          {message.text}
        </div>
      )}

      {/* API Key Section */}
      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ margin: "0 0 16px 0", fontSize: "18px", color: "#333" }}>
          OpenAI API Key
        </h2>
        <div style={{ marginBottom: "12px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "500",
              color: "#333",
            }}
          >
            API Key:
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            style={{
              width: "100%",
              padding: "8px 12px",
              border: "1px solid #ddd",
              borderRadius: "4px",
              fontSize: "14px",
              boxSizing: "border-box",
            }}
          />
        </div>
        <button
          onClick={saveApiKey}
          disabled={saving}
          style={{
            padding: "8px 16px",
            background: "#1da1f2",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "14px",
            cursor: saving ? "not-allowed" : "pointer",
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? "Saving..." : "Save API Key"}
        </button>
        <div
          style={{
            marginTop: "8px",
            fontSize: "12px",
            color: "#666",
          }}
        >
          Get your API key from{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#1da1f2" }}
          >
            OpenAI Platform
          </a>
        </div>
      </div>

      {/* Personas Section */}
      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "18px", color: "#333" }}>
            Personas
          </h2>
          <button
            onClick={addPersona}
            style={{
              padding: "6px 12px",
              background: "#27ae60",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Add Persona
          </button>
        </div>

        {personas.map((persona, index) => (
          <div
            key={persona.id}
            style={{
              border: "1px solid #e1e8ed",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "16px",
              background: "#f8f9fa",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "16px", color: "#333" }}>
                Persona {index + 1}
              </h3>
              <button
                onClick={() => removePersona(index)}
                style={{
                  padding: "4px 8px",
                  background: "#e74c3c",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "4px",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#333",
                  }}
                >
                  Name:
                </label>
                <input
                  type="text"
                  value={persona.name}
                  onChange={(e) => updatePersona(index, "name", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "4px",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#333",
                  }}
                >
                  Style:
                </label>
                <input
                  type="text"
                  value={persona.style}
                  onChange={(e) =>
                    updatePersona(index, "style", e.target.value)
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div style={{ marginTop: "12px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "12px",
                  fontWeight: "500",
                  color: "#333",
                }}
              >
                Context:
              </label>
              <textarea
                value={persona.context}
                onChange={(e) =>
                  updatePersona(index, "context", e.target.value)
                }
                rows={2}
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  fontSize: "13px",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ marginTop: "12px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "12px",
                  fontWeight: "500",
                  color: "#333",
                }}
              >
                Domains (comma-separated):
              </label>
              <input
                type="text"
                value={persona.domains.join(", ")}
                onChange={(e) =>
                  updatePersona(
                    index,
                    "domains",
                    e.target.value.split(",").map((d) => d.trim())
                  )
                }
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  fontSize: "13px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <button
              onClick={() => savePersona(persona)}
              disabled={saving}
              style={{
                marginTop: "12px",
                padding: "6px 12px",
                background: "#1da1f2",
                color: "white",
                border: "none",
                borderRadius: "4px",
                fontSize: "13px",
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? "Saving..." : "Save Persona"}
            </button>
          </div>
        ))}

        {personas.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "#666",
              fontSize: "14px",
            }}
          >
            No personas configured. Add your first persona to get started.
          </div>
        )}
      </div>
    </div>
  );
};

// Render the options page
const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<Options />);
}
