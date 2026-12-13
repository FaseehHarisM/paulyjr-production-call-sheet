import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Info,
  X,
} from 'lucide-react';
import { buildShareUrl } from '../lib/share';
import { validateShootDetails } from '../lib/validation';
import type { CallSheet } from '../types';

type ShareDialogProps = {
  open: boolean;
  callSheet: CallSheet;
  onClose: () => void;
  onCopied: () => void;
};

export function ShareDialog({
  open,
  callSheet,
  onClose,
  onCopied,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const shareResult = useMemo(() => {
    if (!open) {
      return null;
    }
    return buildShareUrl(callSheet);
  }, [open, callSheet]);

  const shootDetailsCheck = useMemo(
    () =>
      validateShootDetails({
        shootDate: callSheet.shootDate,
        location: callSheet.location,
        generalCallTime: callSheet.generalCallTime,
      }),
    [callSheet.shootDate, callSheet.location, callSheet.generalCallTime],
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!open || !shareResult) {
    return null;
  }

  const handleCopy = async () => {
    if (!shareResult.ok) {
      return;
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareResult.url);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopyError(false);
      setCopied(true);
      onCopied();
    } catch {
      if (urlInputRef.current) {
        urlInputRef.current.focus();
        urlInputRef.current.select();
        try {
          const fallbackOk = document.execCommand('copy');
          if (fallbackOk) {
            setCopyError(false);
            setCopied(true);
            onCopied();
            return;
          }
        } catch {
          // Fall through to manual copy notice
        }
      }
      setCopyError(true);
    }
  };

  return (
    <div
      className="dialog-backdrop no-print"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-dialog-title"
        aria-describedby="share-dialog-desc"
      >
        <div className="dialog__header">
          <h2 id="share-dialog-title" className="dialog__title">
            Share this call sheet
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p id="share-dialog-desc" className="dialog__description">
          Anyone with this link can view the production call sheet. No account
          required.
        </p>

        {!shootDetailsCheck.valid ? (
          <div className="dialog__notice dialog__notice--warn">
            <Info size={16} aria-hidden="true" />
            <span>
              Some shoot details (date, location, or general call time) are
              still blank. You can still share this draft or fill them in first.
            </span>
          </div>
        ) : null}

        {shareResult.ok ? (
          <>
            <div className="share-url-field">
              <label htmlFor="share-url-input" className="sr-only">
                Shareable call sheet URL
              </label>
              <input
                ref={urlInputRef}
                id="share-url-input"
                type="text"
                readOnly
                className="input share-url-field__input"
                value={shareResult.url}
                onFocus={(event) => event.currentTarget.select()}
              />
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check size={15} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            {copyError ? (
              <p className="field__error" role="status">
                Automatic copy was blocked by your browser. The link is selected
                above—press Ctrl+C (or Cmd+C) to copy it manually.
              </p>
            ) : null}

            <div className="dialog__notice">
              <Info size={16} aria-hidden="true" />
              <span>
                This link contains your call sheet information. Anyone with the
                link can view it.
              </span>
            </div>

            <div className="dialog__actions dialog__actions--split">
              <a
                href={shareResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost btn--sm"
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span>Open link in new tab</span>
              </a>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="dialog__notice dialog__notice--error" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>{shareResult.message}</span>
            </div>

            <div className="dialog__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
