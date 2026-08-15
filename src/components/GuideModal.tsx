import { useEffect, useId, useRef } from 'react';
import { ALGORITHM_CATALOG } from '../algorithms';
import type { ColorSchemePreference } from '../hooks/useColorScheme';

export interface GuideModalProps {
  open: boolean;
  preference: ColorSchemePreference;
  systemScheme: 'light' | 'dark';
  onChangePreference: (next: ColorSchemePreference) => void;
  onClose: () => void;
}

function isOutsideRect(clientX: number, clientY: number, rect: DOMRect): boolean {
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}

export function GuideModal({
  open,
  preference,
  systemScheme,
  onChangePreference,
  onClose,
}: GuideModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  const supportsClosedBy =
    typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  return (
    <dialog
      ref={dialogRef}
      className="guide-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onPointerDown={(event) => {
        if (supportsClosedBy || !dialogRef.current) return;
        pressedOutsideRef.current = isOutsideRect(
          event.clientX,
          event.clientY,
          dialogRef.current.getBoundingClientRect(),
        );
      }}
      onPointerUp={(event) => {
        if (supportsClosedBy || !dialogRef.current) return;
        if (
          pressedOutsideRef.current &&
          isOutsideRect(
            event.clientX,
            event.clientY,
            dialogRef.current.getBoundingClientRect(),
          )
        ) {
          dialogRef.current.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className="dialog-header">
        <h1 id={titleId} className="dialog-title">
          PathForge Guide &amp; Appearance
        </h1>
        <form method="dialog">
          <button type="submit" className="btn btn-secondary" autoFocus>
            Close
          </button>
        </form>
      </div>

      <div className="dialog-body">
        <section className="dialog-section">
          <h2>Legend &amp; Interactions</h2>
          <ul className="legend-grid">
            <li>
              <span className="swatch is-start" aria-hidden="true" />
              <span>Start Node (drag to reposition)</span>
            </li>
            <li>
              <span className="swatch is-target" aria-hidden="true" />
              <span>Target Node (drag to reposition)</span>
            </li>
            <li>
              <span className="swatch is-wall" aria-hidden="true" />
              <span>Impassable Wall</span>
            </li>
            <li>
              <span className="swatch is-weight" aria-hidden="true" />
              <span>Mud Terrain (5x traversal cost)</span>
            </li>
            <li>
              <span className="swatch is-frontier" aria-hidden="true" />
              <span>Queued Frontier</span>
            </li>
            <li>
              <span className="swatch is-visited" aria-hidden="true" />
              <span>Visited / Settled Node</span>
            </li>
            <li>
              <span className="swatch is-path" aria-hidden="true" />
              <span>Final Reconstructed Path</span>
            </li>
          </ul>
          <p className="dialog-note">
            Click and drag on the canvas to paint terrain, or focus the grid with{' '}
            <kbd>Tab</kbd> and navigate cells with arrow keys plus <kbd>Enter</kbd> /{' '}
            <kbd>Space</kbd>.
          </p>
        </section>

        <section className="dialog-section">
          <h2>Solvers at a Glance</h2>
          <ul className="algo-guide-list">
            {ALGORITHM_CATALOG.map((algo) => (
              <li key={algo.id}>
                <strong>{algo.name}</strong> ({algo.timeComplexity}): {algo.summary}
              </li>
            ))}
          </ul>
        </section>

        <section className="dialog-section">
          <h2>Color Theme</h2>
          <fieldset className="theme-fieldset">
            <legend className="sr-only">Choose interface color theme</legend>
            <label className="theme-option">
              <input
                type="radio"
                name="color-scheme-pref"
                value="system"
                checked={preference === 'system'}
                onChange={() => onChangePreference('system')}
              />
              <span>System (Currently {systemScheme})</span>
            </label>
            <label className="theme-option">
              <input
                type="radio"
                name="color-scheme-pref"
                value="light"
                checked={preference === 'light'}
                onChange={() => onChangePreference('light')}
              />
              <span>Light</span>
            </label>
            <label className="theme-option">
              <input
                type="radio"
                name="color-scheme-pref"
                value="dark"
                checked={preference === 'dark'}
                onChange={() => onChangePreference('dark')}
              />
              <span>Dark</span>
            </label>
          </fieldset>
        </section>
      </div>
    </dialog>
  );
}
