import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { BusinessListing } from '../../types';
import {
  QrCode,
  Download,
  Copy,
  Printer,
  ExternalLink,
  X,
  Check,
  Sparkles,
  Smartphone,
  Info,
} from 'lucide-react';

interface BusinessQRCodeModalProps {
  business: BusinessListing;
  onClose: () => void;
  onOpenEvaluationForm?: () => void;
}

export const BusinessQRCodeModal: React.FC<BusinessQRCodeModalProps> = ({
  business,
  onClose,
  onOpenEvaluationForm,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Generate public evaluation URL
  const evaluationUrl = `${window.location.origin}${window.location.pathname}?evalBiz=${encodeURIComponent(
    business.id
  )}`;

  useEffect(() => {
    async function generateQR() {
      try {
        setLoading(true);
        const url = await QRCode.toDataURL(evaluationUrl, {
          width: 600,
          margin: 2,
          color: {
            dark: '#1c1917', // stone-900
            light: '#ffffff',
          },
          errorCorrectionLevel: 'H',
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error('Failed to generate QR code:', err);
      } finally {
        setLoading(false);
      }
    }
    generateQR();
  }, [evaluationUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(evaluationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `tourbots-eval-qr-${business.businessName.toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${business.businessName} - Guest Evaluation QR Code</title>
          <style>
            @page { size: auto; margin: 20mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; color: #1c1917; padding: 40px; }
            .badge { display: inline-block; background: #d97706; color: #fff; padding: 6px 16px; border-radius: 20px; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; }
            h1 { font-size: 28px; font-weight: 900; margin: 16px 0 6px; }
            p.sub { font-size: 16px; color: #57534e; margin-bottom: 24px; }
            .qr-box { border: 2px dashed #d6d3d1; padding: 24px; display: inline-block; border-radius: 24px; background: #fafaf9; }
            img { width: 280px; height: 280px; }
            .instructions { margin-top: 24px; font-size: 14px; color: #44403c; line-height: 1.6; max-width: 440px; margin-left: auto; margin-right: auto; }
            .footer { margin-top: 36px; font-size: 12px; color: #a8a29e; }
          </style>
        </head>
        <body>
          <span class="badge">TourBots Botswana</span>
          <h1>${business.businessName}</h1>
          <p class="sub">Guest Experience & Tour Guide Evaluation</p>
          <div class="qr-box">
            <img src="${qrDataUrl}" alt="Evaluation QR Code" />
          </div>
          <div class="instructions">
            <strong>Scan with your smartphone camera</strong><br/>
            Share your feedback in 2–3 minutes. No login or download required.
          </div>
          <div class="footer">
            Powered by TourBots Botswana • Secure Guest Feedback Engine
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        id="business-qr-code-modal"
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5 animate-scale-up text-stone-900 relative"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-stone-200 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 flex items-center gap-1">
              <QrCode className="w-3.5 h-3.5" /> Direct Tourist QR Integration
            </span>
            <h2 className="text-xl font-black text-stone-950 mt-0.5">
              Guest Evaluation QR Code
            </h2>
            <p className="text-xs font-semibold text-stone-600">
              {business.businessName}
            </p>
          </div>

          <button
            id="close-qr-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Code Card Display */}
        <div className="bg-stone-50 p-6 rounded-3xl border border-stone-200 flex flex-col items-center justify-center text-center space-y-3">
          <div className="bg-white p-4 rounded-2xl shadow-md border border-stone-200 relative group">
            {loading ? (
              <div className="w-56 h-56 flex items-center justify-center">
                <span className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <img
                src={qrDataUrl}
                alt={`QR code for ${business.businessName} evaluation`}
                className="w-56 h-56 object-contain rounded-lg"
              />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-extrabold text-stone-900 flex items-center justify-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-amber-700" /> Scan with any phone camera
            </p>
            <p className="text-[11px] text-stone-500 max-w-xs font-medium">
              Opens the unified evaluation form with {business.businessName}'s staff & tour guides preloaded. No login required.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Test Scan / Open */}
          <button
            id="qr-test-open-btn"
            onClick={() => {
              if (onOpenEvaluationForm) {
                onClose();
                onOpenEvaluationForm();
              }
            }}
            className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex flex-col items-center justify-center gap-1 shadow-xs transition-all cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Test Form</span>
          </button>

          {/* Download PNG */}
          <button
            id="qr-download-png-btn"
            onClick={handleDownloadQR}
            disabled={loading || !qrDataUrl}
            className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-stone-700" />
            <span>Download</span>
          </button>

          {/* Print Standee */}
          <button
            id="qr-print-btn"
            onClick={handlePrint}
            disabled={loading || !qrDataUrl}
            className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-4 h-4 text-stone-700" />
            <span>Print Stand</span>
          </button>

          {/* Copy Link */}
          <button
            id="qr-copy-url-btn"
            onClick={handleCopyLink}
            className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-800'
            }`}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-stone-700" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
        </div>

        {/* Helpful Tips for Operator */}
        <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200 text-xs space-y-1">
          <p className="font-extrabold text-amber-950 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-amber-700" /> Recommended Placements:
          </p>
          <ul className="list-disc list-inside text-[11px] text-stone-700 space-y-0.5 font-medium">
            <li>Place on tented suite / chalet nightstands and coffee tables</li>
            <li>Display at dining boma tables, bar counters, and safari game vehicles</li>
            <li>Present during reception checkout and airport transfer drop-offs</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
