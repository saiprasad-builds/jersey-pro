import { useState } from "react";
import "./DesignerToolbar.css";

const TABS = ["Garment", "Logo", "Text", "Export"];

export default function DesignerToolbar({
  garments,
  garment,
  onSelectGarment,
  onUploadLogo,
  words,
  onWordsChange,
  wordColor,
  onWordColorChange,
  onAddText,
  layers,
  selected,
  onSelectLayer,
  activeLayer,
  moving,
  onToggleMoving,
  onSizeChange,
  onRemoveLayer,
  onSave,
  onLoad,
  onDownload,
  downloadDisabled,
  isDownloading,
  error,
}) {
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const panelId = `designer-tools-${activeTab.toLowerCase()}`;

  const layerControls = activeLayer && (
    <div className="designer-toolbar__layer-controls">
      <label className="designer-toolbar__field">
        Layer
        <select
          aria-label="Layer"
          value={selected}
          onChange={(event) => onSelectLayer(Number(event.target.value))}
        >
          {layers.map((layer) => (
            <option key={layer.id} value={layer.id}>{layer.label}</option>
          ))}
        </select>
      </label>
      <button type="button" onClick={onToggleMoving}>
        {moving ? "Done" : "Move"}
      </button>
      <label className="designer-toolbar__field designer-toolbar__size">
        Size
        <input
          type="range"
          aria-label="Layer size"
          min="0.03"
          max="0.5"
          step="0.01"
          value={activeLayer.size}
          onChange={(event) => onSizeChange(Number(event.target.value))}
        />
      </label>
      <button type="button" onClick={onRemoveLayer}>Remove</button>
    </div>
  );

  return (
    <section
      className="designer-toolbar"
      id="step-garment"
      aria-label="Jersey design tools"
    >
      <div className="designer-toolbar__tabs" role="tablist" aria-label="Design tools">
        {TABS.map((tab) => (
          <button
            key={tab}
            id={`designer-tab-${tab.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls={`designer-tools-${tab.toLowerCase()}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div
        className="designer-toolbar__panel"
        id={panelId}
        role="tabpanel"
        aria-labelledby={`designer-tab-${activeTab.toLowerCase()}`}
      >
        {activeTab === "Garment" && (
          <div className="designer-toolbar__controls">
            {garments.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item === garment}
                onClick={() => onSelectGarment(item)}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        {activeTab === "Logo" && (
          <div className="designer-toolbar__controls">
            <label className="designer-toolbar__upload">
              Upload logo
              <input type="file" accept="image/*" onChange={onUploadLogo} />
            </label>
            {layerControls}
          </div>
        )}

        {activeTab === "Text" && (
          <div className="designer-toolbar__controls">
            <input
              className="designer-toolbar__text"
              value={words}
              placeholder="Your text"
              aria-label="Text to add"
              maxLength={24}
              onChange={(event) => onWordsChange(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && onAddText()}
            />
            <label className="designer-toolbar__field">
              Text colour
              <input
                type="color"
                aria-label="Text colour"
                value={wordColor}
                onChange={(event) => onWordColorChange(event.target.value)}
              />
            </label>
            <button type="button" onClick={onAddText}>Add text</button>
            {layerControls}
          </div>
        )}

        {activeTab === "Export" && (
          <div className="designer-toolbar__controls">
            <button type="button" onClick={onSave}>Save</button>
            <button type="button" onClick={onLoad}>Load</button>
            <button
              type="button"
              onClick={onDownload}
              disabled={downloadDisabled}
            >
              {isDownloading ? "Preparing GLB..." : "Download GLB"}
            </button>
          </div>
        )}
      </div>

      {error && <p className="designer-toolbar__error" role="alert">{error}</p>}
    </section>
  );
}
