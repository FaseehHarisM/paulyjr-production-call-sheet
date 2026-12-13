import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Eye,
  PencilLine,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CallSheet } from './components/CallSheet';
import { CastSection } from './components/CastSection';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Header } from './components/Header';
import { SceneSection } from './components/SceneSection';
import { ShareDialog } from './components/ShareDialog';
import { ShootDetailsForm } from './components/ShootDetailsForm';
import { ToastContainer } from './components/Toast';
import { useCallSheet } from './hooks/useCallSheet';
import { parseShareHash, type ParsedShareHash } from './lib/share';
import { sortCast, sortScenes } from './lib/sorting';
import { createId } from './lib/storage';
import type { CallSheet as CallSheetData, MobileView, ToastMessage } from './types';

function useToasts() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, 2800);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return { toasts, showToast, dismissToast };
}

function EditorWorkspace() {
  const {
    callSheet,
    sortedScenes,
    sortedCast,
    hasContent,
    storageAvailable,
    recoveredFromCorruptStorage,
    updateShootDetails,
    addScene,
    updateScene,
    deleteScene,
    addCastMember,
    updateCastMember,
    deleteCastMember,
    loadExample,
    clearDraft,
  } = useCallSheet();

  const [mobileView, setMobileView] = useState<MobileView>('edit');
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const { toasts, showToast, dismissToast } = useToasts();
  const notifiedCorruptRef = useRef(false);

  useEffect(() => {
    if (recoveredFromCorruptStorage && !notifiedCorruptRef.current) {
      notifiedCorruptRef.current = true;
      showToast(
        'Saved draft data was unreadable and reset to a blank sheet.',
        'error',
      );
    }
  }, [recoveredFromCorruptStorage, showToast]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="app-shell">
      <Header
        mode="editor"
        onShare={() => setShareDialogOpen(true)}
        onPrint={handlePrint}
      />

      <main className="editor-page">
        <div className="page-intro no-print">
          <div className="page-intro__copy">
            <h1 className="page-intro__title">Daily Call Sheet</h1>
            <div className="page-intro__meta">
              <p className="page-intro__tagline">
                Everything for your shoot day, in one place.
              </p>
              <span className="page-intro__dot" aria-hidden="true">
                ·
              </span>
              <span
                className={`save-status ${
                  storageAvailable
                    ? 'save-status--saved'
                    : 'save-status--memory'
                }`}
                title={
                  storageAvailable
                    ? 'Changes are automatically stored in this browser'
                    : 'Browser storage is unavailable; changes remain in memory for this session'
                }
              >
                <Check size={12} aria-hidden="true" />
                <span>
                  {storageAvailable
                    ? 'Saved on this device'
                    : 'Session only'}
                </span>
              </span>
            </div>
          </div>

          <div className="page-intro__controls">
            {hasContent ? (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setClearDialogOpen(true)}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Clear</span>
              </button>
            ) : null}

            <div
              className="mobile-view-switch"
              role="tablist"
              aria-label="Workspace view"
            >
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'edit'}
              className={`mobile-view-switch__tab ${
                mobileView === 'edit' ? 'is-active' : ''
              }`}
              onClick={() => setMobileView('edit')}
            >
              <PencilLine size={15} aria-hidden="true" />
              <span>EDIT</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'preview'}
              className={`mobile-view-switch__tab ${
                mobileView === 'preview' ? 'is-active' : ''
              }`}
              onClick={() => setMobileView('preview')}
            >
              <Eye size={15} aria-hidden="true" />
              <span>PREVIEW</span>
            </button>
          </div>
        </div>
      </div>

        <div className="workspace-grid">
          <div
            className={`workspace-grid__editor no-print ${
              mobileView === 'edit' ? 'is-visible-mobile' : 'is-hidden-mobile'
            }`}
          >
            {!hasContent ? (
              <div className="starter-banner">
                <p className="starter-banner__text">
                  Enter your shoot details below, or preview a sample shoot day.
                </p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    loadExample();
                    showToast('Example call sheet loaded.');
                  }}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Load Example</span>
                </button>
              </div>
            ) : null}

            <ShootDetailsForm
              shootDate={callSheet.shootDate}
              location={callSheet.location}
              generalCallTime={callSheet.generalCallTime}
              onChange={updateShootDetails}
            />

            <SceneSection
              scenes={sortedScenes}
              onAdd={(scene) => {
                addScene(scene);
                showToast('Scene added.');
              }}
              onUpdate={(id, scene) => {
                updateScene(id, scene);
                showToast('Scene updated.');
              }}
              onDelete={(id) => {
                deleteScene(id);
                showToast('Scene removed.', 'default');
              }}
            />

            <CastSection
              cast={sortedCast}
              onAdd={(member) => {
                addCastMember(member);
                showToast('Cast member added.');
              }}
              onUpdate={(id, member) => {
                updateCastMember(id, member);
                showToast('Cast member updated.');
              }}
              onDelete={(id) => {
                deleteCastMember(id);
                showToast('Cast member removed.', 'default');
              }}
            />
          </div>

          <aside
            className={`workspace-grid__preview ${
              mobileView === 'preview' ? 'is-visible-mobile' : 'is-hidden-mobile'
            }`}
            aria-label="Live call sheet preview"
          >
            <div className="preview-pane">
              <div className="preview-pane__label no-print">
                <span>LIVE PREVIEW</span>
                <span className="preview-pane__hint">
                  Updates automatically
                </span>
              </div>
              <CallSheet
                callSheet={callSheet}
                sortedScenes={sortedScenes}
                sortedCast={sortedCast}
                variant="preview"
              />
            </div>
          </aside>
        </div>
      </main>

      <footer className="app-footer no-print">
        <span>Prepared with Pauly Jr. Pictures</span>
      </footer>

      {shareDialogOpen ? (
        <ShareDialog
          open={shareDialogOpen}
          callSheet={callSheet}
          onClose={() => setShareDialogOpen(false)}
          onCopied={() => showToast('Link copied.')}
        />
      ) : null}

      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear current draft?"
        description="This will clear shoot details, scenes, and cast members from your local draft on this device."
        confirmLabel="Clear Draft"
        onConfirm={() => {
          clearDraft();
          setClearDialogOpen(false);
          showToast('Draft cleared.', 'default');
        }}
        onCancel={() => setClearDialogOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function PublicCallSheetView({
  callSheet,
  onOpenEditor,
}: {
  callSheet: CallSheetData;
  onOpenEditor: () => void;
}) {
  const sortedScenes = useMemo(
    () => sortScenes(callSheet.scenes),
    [callSheet.scenes],
  );
  const sortedCast = useMemo(
    () => sortCast(callSheet.cast),
    [callSheet.cast],
  );

  return (
    <div className="app-shell app-shell--public">
      <Header
        mode="public"
        onPrint={() => window.print()}
        onOpenEditor={onOpenEditor}
      />

      <main className="public-page">
        <CallSheet
          callSheet={callSheet}
          sortedScenes={sortedScenes}
          sortedCast={sortedCast}
          variant="public"
        />
      </main>
    </div>
  );
}

function InvalidShareView({ onReturnToApp }: { onReturnToApp: () => void }) {
  return (
    <div className="app-shell">
      <Header
        mode="public"
        showPublicPrint={false}
        onPrint={() => window.print()}
        onOpenEditor={onReturnToApp}
      />
      <main className="invalid-share-page">
        <div className="invalid-share-card" role="alert">
          <div className="invalid-share-card__icon" aria-hidden="true">
            <AlertTriangle size={24} />
          </div>
          <h1 className="invalid-share-card__title">
            This call sheet link appears to be invalid or incomplete.
          </h1>
          <p className="invalid-share-card__text">
            The shared URL may have been truncated or altered. Ask the
            production team to share the link again, or open the editor to
            create a new call sheet.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onReturnToApp}
          >
            Return to Application
          </button>
        </div>
      </main>
    </div>
  );
}

export function App() {
  const [shareState, setShareState] = useState<ParsedShareHash>(() =>
    parseShareHash(window.location.hash),
  );

  useEffect(() => {
    const handleHashChange = () => {
      setShareState(parseShareHash(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const returnToEditor = useCallback(() => {
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
    setShareState({ status: 'none' });
  }, []);

  if (shareState.status === 'valid') {
    return (
      <PublicCallSheetView
        callSheet={shareState.callSheet}
        onOpenEditor={returnToEditor}
      />
    );
  }

  if (shareState.status === 'invalid') {
    return <InvalidShareView onReturnToApp={returnToEditor} />;
  }

  return <EditorWorkspace />;
}

export default App;
