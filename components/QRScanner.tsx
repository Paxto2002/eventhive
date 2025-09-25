
import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, type Html5QrcodeResult } from 'html5-qrcode';

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanFailure: (error: string) => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, onScanFailure }) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scannerContainerId = "qr-reader";

  useEffect(() => {
    scannerRef.current = new Html5Qrcode(scannerContainerId);
    
    const startScanner = async () => {
      try {
        const cameras = await Html5Qrcode.getCameras();
        if (cameras && cameras.length) {
          await scannerRef.current.start(
            cameras[0].id,
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
            },
            (decodedText, decodedResult: Html5QrcodeResult) => {
              onScanSuccess(decodedText);
            },
            (error) => {
              // This callback is called frequently, so we don't log every failure.
            }
          );
        } else {
            setErrorMessage("No camera found on this device.");
            onScanFailure("No camera found on this device.");
        }
      } catch (err) {
        const errorMsg = `Unable to start QR scanner: ${err}`;
        setErrorMessage(errorMsg);
        onScanFailure(errorMsg);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Failed to stop QR scanner", err));
      }
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto">
      {errorMessage && <p className="text-red-500 text-center mb-4">{errorMessage}</p>}
      <div id={scannerContainerId} className="w-full border-4 border-gray-300 rounded-lg overflow-hidden"></div>
    </div>
  );
};

export default QRScanner;
