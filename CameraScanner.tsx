import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, Check, RefreshCcw, Loader2, Sparkles, ScanLine } from 'lucide-react';

interface CameraScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageData: string) => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCapturedImage(null);
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg');
        setCapturedImage(data);
      }
    }
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-2xl bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-800">
        
        {/* Header */}
        <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex items-center space-x-2 text-white">
            <ScanLine className="w-5 h-5 text-brand-500 animate-pulse" />
            <span className="font-bold text-lg tracking-tight">AI Smart Scan</span>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Viewfinder */}
        <div className="aspect-[4/3] bg-black flex items-center justify-center overflow-hidden relative">
          {error ? (
            <div className="text-center p-8">
               <Camera className="w-12 h-12 text-gray-600 mx-auto mb-4" />
               <p className="text-gray-400">{error}</p>
            </div>
          ) : capturedImage ? (
            <img src={capturedImage} className="w-full h-full object-contain" alt="Captured" />
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 pointer-events-none border-[2px] border-white/20 m-12 rounded-xl flex items-center justify-center">
                 <div className="w-full h-0.5 bg-brand-500/50 absolute animate-scan"></div>
              </div>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="p-8 bg-gray-900">
          {!capturedImage ? (
            <div className="flex flex-col items-center">
              <button 
                onClick={takePhoto}
                className="w-20 h-20 rounded-full bg-white p-1 shadow-lg hover:scale-105 active:scale-95 transition-transform"
              >
                <div className="w-full h-full rounded-full border-4 border-gray-900 flex items-center justify-center">
                   <div className="w-14 h-14 rounded-full bg-brand-600"></div>
                </div>
              </button>
              <p className="text-gray-400 text-sm mt-4 font-medium">Capture document for OCR & Barcode scanning</p>
            </div>
          ) : (
            <div className="flex justify-center items-center space-x-12">
              <button 
                onClick={() => setCapturedImage(null)}
                className="flex flex-col items-center space-y-2 text-gray-400 hover:text-white transition-colors"
              >
                <div className="p-4 bg-gray-800 rounded-full">
                   <RefreshCcw className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest">Retake</span>
              </button>
              
              <button 
                onClick={handleConfirm}
                className="flex flex-col items-center space-y-2 text-brand-400 hover:text-brand-300 transition-colors"
              >
                <div className="p-6 bg-brand-600 text-white rounded-full shadow-xl shadow-brand-500/20">
                   <Check className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest">Process with AI</span>
              </button>
            </div>
          )}
        </div>
        
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 10%; }
          100% { top: 90%; }
        }
        .animate-scan {
          position: relative;
          animation: scan 2s linear infinite alternate;
        }
      `}</style>
    </div>
  );
};