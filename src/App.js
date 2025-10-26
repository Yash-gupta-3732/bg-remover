import React, { useState } from "react";
import { useDropzone } from "react-dropzone";

function App() {
  const [images, setImages] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [enhance, setEnhance] = useState(false);

  const onDrop = (acceptedFiles) => {
    setImages(acceptedFiles);
    setResults([]);
    setProgress(0);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
  });

  const removeBg = async () => {
    if (images.length === 0) return;
    setLoading(true);
    setResults([]);
    setProgress(0);

    const formData = new FormData();
    images.forEach((file) => formData.append("images", file));
    formData.append("enhance", enhance); // send toggle to backend

    try {
      const res = await fetch("http://localhost:5000/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to process images");

      const contentType = res.headers.get("content-type");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      if (contentType.includes("zip")) {
        setResults([{ url, name: "processed_images.zip", type: "zip" }]);
      } else {
        setResults([{ url, name: images[0].name.replace(/\.[^/.]+$/, "") + "-no-bg.png", type: "png" }]);
      }
      setProgress(100);
    } catch (err) {
      console.error(err);
      alert("Something went wrong while removing background.");
    }
    setLoading(false);
  };

  const downloadFile = (url, name) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
  };

  return (
    <div style={{ textAlign: "center", padding: "50px", fontFamily: "sans-serif" }}>
      <h1>✨ Multi-Person Background Remover (U²-Net Powered)</h1>

      <div
        {...getRootProps()}
        style={{
          border: "2px dashed #6a00ff",
          padding: "40px",
          margin: "20px auto",
          width: "400px",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        <input {...getInputProps()} />
        {isDragActive ? <p>Drop the images here...</p> : <p>Drag & drop images here, or click to select</p>}
      </div>

      {images.length > 0 && <p>{images.length} image(s) selected</p>}

      <label style={{ display: "block", margin: "10px 0" }}>
        <input type="checkbox" checked={enhance} onChange={(e) => setEnhance(e.target.checked)} />
        Enhance Quality
      </label>

      <button
        onClick={removeBg}
        disabled={images.length === 0 || loading}
        style={{
          padding: "10px 20px",
          backgroundColor: "#6a00ff",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {loading ? `Processing... ${progress}%` : "Remove Background"}
      </button>

      {loading && (
        <div
          style={{
            marginTop: "20px",
            width: "400px",
            height: "20px",
            border: "1px solid #ccc",
            borderRadius: "10px",
            margin: "20px auto",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              backgroundColor: "#6a00ff",
              borderRadius: "10px",
              transition: "width 0.3s",
            }}
          ></div>
        </div>
      )}

      <div style={{ marginTop: "40px" }}>
        {results.map((res, idx) => (
          <div key={idx}>
            {res.type === "png" ? (
              <>
                <img
                  src={res.url}
                  alt="Result"
                  style={{ maxWidth: "200px", borderRadius: "10px", border: "1px solid #ccc", marginBottom: "10px" }}
                />
                <br />
              </>
            ) : (
              <p>Multiple images processed! Download ZIP below 👇</p>
            )}
            <button
              onClick={() => downloadFile(res.url, res.name)}
              style={{
                padding: "8px 16px",
                backgroundColor: "#00b300",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Download {res.type === "zip" ? "All Images" : "Image"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
