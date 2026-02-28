import { useEffect, useRef, useState } from "react";

const CANVAS_SIZE = 280;

type PredictionResponse = {
  prediction: number;
  confidence: number;
};

export default function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setDrawing(true);
    lastPoint.current = {
      x: e.nativeEvent.offsetX,
      y: e.nativeEvent.offsetY,
    };
  };

  const stopDraw = () => {
    setDrawing(false);
    lastPoint.current = null;
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !canvasRef.current || !lastPoint.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const x = e.nativeEvent.offsetX;
    const y = e.nativeEvent.offsetY;

    ctx.strokeStyle = "#111";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPoint.current = { x, y };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    setResult(null);
    setError(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const predict = async () => {
    if (!canvasRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current!.toBlob(resolve)
      );

      if (!blob) throw new Error("Failed to capture canvas");

      const formData = new FormData();
      formData.append("image", blob, "digit.png");

      const res = await fetch("http://localhost:5001/predict",  {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Backend error");
      }

      const data: PredictionResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError("Could not reach backend. Is Flask running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="canvas-wrap">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="canvas"
        onMouseDown={startDraw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onMouseMove={draw}
      />

      <div className="actions">
        <button className="btn secondary" onClick={clearCanvas}>
          Clear
        </button>
        <button className="btn primary" onClick={predict} disabled={loading}>
          {loading ? "Predicting..." : "Predict"}
        </button>
      </div>

      {result && (
        <div className="result">
          <span>Prediction:</span>
          <strong>
            {result.prediction} ({result.confidence}%)
          </strong>
        </div>
      )}

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}
    </div>
  );
}