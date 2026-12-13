import { Printer, Share2, SquarePen } from 'lucide-react';

type HeaderProps = {
  mode: 'editor' | 'public';
  showPublicPrint?: boolean;
  onShare?: () => void;
  onPrint: () => void;
  onOpenEditor?: () => void;
};

export function Header({
  mode,
  showPublicPrint = true,
  onShare,
  onPrint,
  onOpenEditor,
}: HeaderProps) {
  return (
    <header className="app-header no-print">
      <div className="app-header__inner">
        <div className="brand-identity">
          <img
            src="/pauly-jr-logo.png"
            alt="Pauly Jr. Pictures logo"
            className="brand-logo"
            width={38}
            height={38}
          />
          <div className="brand-lockup">
            <div className="brand-lockup__company">PAULY JR. PICTURES</div>
            <div className="brand-lockup__product">PRODUCTION CALL SHEET</div>
          </div>
        </div>

        {mode === 'editor' ? (
          <div className="app-header__actions">
            <div className="app-header__buttons">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onPrint}
              >
                <Printer size={15} aria-hidden="true" />
                <span>Print</span>
              </button>

              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={onShare}
              >
                <Share2 size={15} aria-hidden="true" />
                <span>Share Call Sheet</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="app-header__actions">
            {showPublicPrint ? (
              <span className="public-badge">Read-only shared call sheet</span>
            ) : null}
            <div className="app-header__buttons">
              {showPublicPrint ? (
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={onPrint}
                >
                  <Printer size={15} aria-hidden="true" />
                  <span>Print</span>
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onOpenEditor}
              >
                <SquarePen size={15} aria-hidden="true" />
                <span>Open Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
