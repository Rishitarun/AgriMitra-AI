import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, Upload, AlertCircle, CheckCircle2, Image as ImageIcon, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CameraCaptureProps {
  onImageCaptured: (base64Data: string, mimeType: string) => void;
  title?: string;
  subtitle?: string;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onImageCaptured,
  title,
  subtitle,
}) => {
  const { t } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<{ message: string; isDismissed: boolean } | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('UNSUPPORTED');
      }

      let mediaStream: MediaStream | null = null;

      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (errConstraint: any) {
        console.warn('Constraint fallback, trying generic video:', errConstraint);
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      if (mediaStream) {
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play();
        }
        setIsCameraActive(true);
        setCapturedImage(null);
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      const isDismissed =
        err.name === 'NotAllowedError' ||
        err.name === 'PermissionDeniedError' ||
        (err.message && err.message.toLowerCase().includes('permission dismissed'));

      let errorMsg = '';
      if (isDismissed) {
        errorMsg = t.camera.permDismissed;
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError' || err.message === 'UNSUPPORTED') {
        errorMsg = t.camera.noHardware;
      } else {
        errorMsg = `${t.camera.genericErrorPrefix}: ${t.cameraFallback}`;
      }

      setCameraError({ message: errorMsg, isDismissed });
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedImage(dataUrl);
        stopCamera();
        onImageCaptured(dataUrl, 'image/jpeg');
      }
    }
  };

  const processSelectedFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setCameraError({
        message: t.camera.invalidFile,
        isDismissed: false,
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setCapturedImage(result);
      setCameraError(null);
      stopCamera();
      onImageCaptured(result, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5 md:p-6 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-emerald-50 gap-2">
        <div>
          <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-600" />
            {title || t.camera.title}
          </h3>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            {subtitle || t.camera.subtitle}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 font-medium rounded-full self-start sm:self-center border border-emerald-200/60">
          {t.camera.secureBadge}
        </span>
      </div>

      {/* Camera Viewport or Preview Area */}
      <div className="relative bg-slate-900 rounded-xl overflow-hidden min-h-[260px] md:min-h-[340px] flex items-center justify-center border-2 border-dashed border-emerald-200/50">
        {capturedImage ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center p-2">
            <img
              src={capturedImage}
              alt={t.camera.photoReady}
              className="max-h-[320px] w-auto object-contain rounded-lg shadow-md"
            />
            <div className="absolute top-4 right-4 bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow">
              <CheckCircle2 className="w-4 h-4" />
              {t.camera.photoReady}
            </div>
          </div>
        ) : isCameraActive ? (
          <div className="relative w-full h-full flex flex-col items-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full max-h-[360px] object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-0 pointer-events-none border-2 border-emerald-400/40 m-6 rounded-xl flex items-center justify-center">
              <span className="text-white/80 text-xs bg-black/40 px-3 py-1 rounded backdrop-blur-xs">
                {t.camera.centerGuide}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 text-slate-300 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-emerald-400 mb-3 border border-emerald-500/20">
              <Camera className="w-8 h-8" />
            </div>
            <p className="text-sm font-medium text-white mb-1">
              {t.camera.startTitle}
            </p>
            <p className="text-xs text-slate-400 max-w-sm mb-4">
              {t.camera.startDesc}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => nativeCameraInputRef.current?.click()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{t.camera.mobileCamera}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{t.camera.chooseGallery}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Standard file input for gallery */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Direct mobile camera capture input */}
      <input
        type="file"
        ref={nativeCameraInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        capture="environment"
        className="hidden"
      />

      {/* Enhanced Camera Error / Permission Notice */}
      {cameraError && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl text-xs md:text-sm shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-amber-900">{cameraError.message}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.camera.chooseGallery}</span>
                </button>

                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="px-3.5 py-1.5 bg-amber-800 hover:bg-amber-900 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{t.camera.mobileCamera}</span>
                </button>

                <button
                  type="button"
                  onClick={startCamera}
                  className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.camera.retryPermission}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
        {!isCameraActive && !capturedImage && (
          <button
            onClick={startCamera}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition shadow-sm cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            {t.cameraStart}
          </button>
        )}

        {isCameraActive && (
          <>
            <button
              onClick={capturePhoto}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-md cursor-pointer animate-pulse"
            >
              <Camera className="w-4 h-4" />
              {t.capturePhoto}
            </button>
            <button
              onClick={stopCamera}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-xl text-sm transition cursor-pointer"
            >
              {t.cameraStop}
            </button>
          </>
        )}

        {capturedImage && (
          <button
            onClick={retakePhoto}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {t.retakePhoto}
          </button>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold rounded-xl text-sm transition cursor-pointer"
        >
          <Upload className="w-4 h-4 text-emerald-600" />
          {t.uploadGallery}
        </button>

        <button
          onClick={() => nativeCameraInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold rounded-xl text-sm transition cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-slate-600" />
          <span>{t.camera.deviceCamera}</span>
        </button>
      </div>
    </div>
  );
};
