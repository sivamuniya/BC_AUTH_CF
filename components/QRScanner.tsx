import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, AlertCircle, X } from 'lucide-react';

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScan, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", "true");
          videoRef.current.play().then(() => {
             setLoading(false);
             requestRef.current = requestAnimationFrame(tick);
          });
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setPermissionError(true);
        setLoading(false);
        if (onError) onError("Camera permission denied.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  const tick = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.height = videoRef.current.videoHeight;
      canvas.width = videoRef.current.videoWidth;

      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data) {
        onScan(code.data);
      }
    }
    requestRef.current = requestAnimationFrame(tick);
  };

  return (
    <div className="relative bg-black w-full aspect-square md:aspect-video flex items-center justify-center overflow-hidden rounded-xl shadow-2xl">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center text-white space-x-2 z-20">
          <Camera className="animate-pulse w-8 h-8" />
          <span className="font-medium tracking-wide">Initializing Lens...</span>
        </div>
      )}
      
      {permissionError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center z-20 bg-slate-900">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="font-bold text-lg">Camera Access Denied</p>
          <p className="text-sm text-slate-400 mt-2">Please enable camera permissions to scan QR codes.</p>
        </div>
      )}

      <video 
        ref={videoRef} 
        className="absolute inset-0 w-full h-full object-cover opacity-80" 
        muted 
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Premium Visual Overlay */}
      {!loading && !permissionError && (
        <div className="absolute inset-0 pointer-events-none z-10">
            {/* Darkened Borders */}
            <div className="absolute inset-0 border-[60px] border-slate-900/60 backdrop-blur-[2px]"></div>
            
            {/* Center Frame */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64">
                {/* Corners */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-lg"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-500 rounded-tr-lg"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-500 rounded-bl-lg"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-lg"></div>
                
                {/* Laser Animation */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-[scan_2s_infinite_linear]"></div>
            </div>

            <div className="absolute bottom-8 left-0 right-0 text-center">
                <p className="text-white/80 text-sm font-medium bg-black/40 inline-block px-4 py-2 rounded-full backdrop-blur-md">
                    Align QR code within the frame
                </p>
            </div>
        </div>
      )}
      <style>{`
        @keyframes scan {
            0% { top: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default QRScanner;