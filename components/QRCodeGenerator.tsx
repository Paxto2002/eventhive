import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface QRCodeGeneratorProps {
  value: string;
  size?: number;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ value, size = 256 }) => {
  return (
    <div className="p-4 bg-white rounded-lg shadow-inner inline-block">
      <QRCodeCanvas value={value} size={size} level="H" />
    </div>
  );
};

export default QRCodeGenerator;
