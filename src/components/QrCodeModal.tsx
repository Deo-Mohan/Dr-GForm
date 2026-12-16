import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import type { FormRecord } from '../types/gform';

interface QrCodeModalProps {
  form: FormRecord | null;
  onClose: () => void;
}

export function QrCodeModal({ form, onClose }: QrCodeModalProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!form) return;
    let active = true;
    QRCode.toDataURL(form.responderUri, {
      width: 512,
      margin: 2,
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [form]);

  if (!form) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const safeTitle = form.title.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 40);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${safeTitle || 'form'}-qr.png`;
    link.click();
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(form.responderUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm dark:bg-black/75">
      <div className="animate-modal-pop max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <h2 className="truncate text-sm font-semibold text-stone-900 dark:text-white">
              Form QR Code
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-center">
          <div>
            <h3 className="line-clamp-2 text-sm font-bold text-stone-900 dark:text-white">
              {form.title}
            </h3>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-zinc-400">
              Scan to open Google Form directly
            </p>
          </div>

          <div className="mx-auto inline-flex rounded-2xl border border-stone-200 bg-white p-3 shadow-xs">
            {dataUrl ? (
              <img
                src={dataUrl}
                alt={`QR code for ${form.title}`}
                className="h-52 w-52 rounded-lg"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-xs text-stone-400">
                Generating QR...
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!dataUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" /> Download PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
