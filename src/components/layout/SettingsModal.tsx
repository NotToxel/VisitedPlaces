import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { AlertCircle, Check, Copy, Download, Home, Moon, Sun, Upload, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { UserPlacesMap } from '../../store/useStore';
import { useShareCodeCopy } from '../../hooks/useShareCodeCopy';
import { deserializePlaces, serializePlaces } from '../../utils/serialization';

function describePlaces(places: UserPlacesMap): string {
  let countries = 0;
  const regions = new Set<string>();
  for (const [id, place] of Object.entries(places)) {
    const hasRecord = place.status !== 'NONE' || place.lived || place.periods?.length;
    const recordedRegions = Object.entries(place.regions).filter(([, status]) => status !== 'NONE').map(([region]) => region);
    recordedRegions.push(...Object.keys(place.livedRegions ?? {}), ...Object.keys(place.regionPeriods ?? {}));
    if (id.includes('-')) {
      if (hasRecord) regions.add(id);
    } else if (hasRecord || recordedRegions.length) {
      countries++;
    }
    for (const region of recordedRegions) regions.add(region);
  }
  return `${countries} ${countries === 1 ? 'country' : 'countries'} and ${regions.size} ${regions.size === 1 ? 'region' : 'regions'}`;
}

interface SettingsModalProps { onClose: () => void }

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { places, loadPlaces, theme, toggleTheme, livedTrackingEnabled, setLivedTrackingEnabled } = useStore();
  const [importCode, setImportCode] = useState('');
  const [importPreview, setImportPreview] = useState<UserPlacesMap | null>(null);
  const previewSummary = useRef<HTMLParagraphElement>(null);
  const codeField = useRef<HTMLTextAreaElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [clearConfirmInput, setClearConfirmInput] = useState('');
  const myShareCode = serializePlaces(places);
  const { copy, status: copyStatus } = useShareCodeCopy(myShareCode);
  const currentPlacesDescription = describePlaces(places);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (importPreview) previewSummary.current?.focus();
  }, [importPreview]);

  const previewImport = () => {
    const deserialized = deserializePlaces(importCode.trim());
    if (!deserialized) { setImportStatus('error'); return; }
    setImportStatus('idle');
    setImportPreview(deserialized);
  };

  const confirmImport = () => {
    if (!importPreview) return;
    loadPlaces(importPreview);
    setImportPreview(null);
    setImportCode('');
    setImportStatus('success');
  };

  const handleClearAllData = () => {
    if (clearConfirmInput !== 'CLEAR') return;
    localStorage.removeItem('visited-places-storage');
    localStorage.removeItem('visited-places-v2');
    localStorage.removeItem('visited-places-compare-groups');
    localStorage.removeItem('visited-places-active-group-id');
    localStorage.setItem('visited-places-storage', JSON.stringify({ state: { theme, places: {} }, version: 0 }));
    window.location.reload();
  };

  return ReactDOM.createPortal(<>
    <div className="survey-settings-backdrop" onClick={onClose} aria-hidden="true" />
    <div className="survey-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <header className="settings-header"><div><h2 id="settings-title">Settings</h2><p>Make this atlas yours.</p></div><button className="settings-close" onClick={onClose} aria-label="Close settings"><X size={20} /></button></header>
      <div className="settings-scroll">
        <section className="settings-section"><div className="settings-section-title"><h3>Appearance</h3><p>Choose the light that suits your map.</p></div><div className="settings-theme-options" role="group" aria-label="Color theme"><button className={theme === 'light' ? 'selected' : ''} onClick={() => { if (theme !== 'light') toggleTheme(); }} aria-pressed={theme === 'light'}><Sun size={20} /><span>Light</span>{theme === 'light' && <Check size={16} />}</button><button className={theme === 'dark' ? 'selected' : ''} onClick={() => { if (theme !== 'dark') toggleTheme(); }} aria-pressed={theme === 'dark'}><Moon size={20} /><span>Dark</span>{theme === 'dark' && <Check size={16} />}</button></div></section>
        <section className="settings-section">
          <div className="settings-section-title"><h3>Tracking Options</h3><p>Enable additional tracking layers for your travel history.</p></div>
          <div className="settings-action">
            <label className="settings-toggle-row">
              <div className="settings-toggle-info">
                <div className="settings-toggle-title">
                  <Home size={17} />
                  <h4>Track places you've lived</h4>
                </div>
                <p>Record countries and regions you've called home, log multiple time periods, and view a life residency timeline in Analytics.</p>
              </div>
              <input
                type="checkbox"
                className="survey-checkbox"
                checked={livedTrackingEnabled}
                onChange={e => setLivedTrackingEnabled(e.target.checked)}
                aria-label="Track places you've lived"
              />
            </label>
          </div>
        </section>
        <section className="settings-section">
          <div className="settings-section-title"><h3>Your data</h3><p>{currentPlacesDescription} saved in this browser.</p></div>
          <div className="settings-action">
            <div className="settings-action-heading"><Download size={19} aria-hidden="true" /><h4>Export your map</h4></div>
            <p>Keep a backup or share your places with someone else.</p>
            <div className="settings-code-row">
              <input aria-label="Your share code" readOnly value={myShareCode} onFocus={(event) => event.currentTarget.select()} onClick={(event) => event.currentTarget.select()} />
              <button type="button" onClick={copy}><Copy size={16} aria-hidden="true" />{copyStatus === 'copied' ? 'Copied' : 'Copy code'}</button>
            </div>
            <span className="sr-only" role="status">{copyStatus === 'copied' ? 'Share code copied.' : ''}</span>
            {copyStatus === 'error' && !importPreview && <p className="settings-feedback settings-feedback--error" role="alert">Couldn’t copy automatically. Select your share code to copy it manually.</p>}
          </div>
          <div className="settings-action">
            <div className="settings-action-heading"><Upload size={19} aria-hidden="true" /><h4>Import a map</h4></div>
            <p>Review a saved code before replacing your places on this device.</p>
            <form onSubmit={(event) => { event.preventDefault(); previewImport(); }}>
              <label className="settings-field-label" htmlFor="settings-import">Saved share code</label>
              <textarea ref={codeField} id="settings-import" rows={3} value={importCode} onChange={(event) => {
                setImportCode(event.target.value);
                setImportStatus('idle');
                setImportPreview(null);
              }} placeholder="Paste your code here" />
              {!importPreview && <button type="submit" className="settings-import-button" disabled={!importCode.trim()}>Preview import</button>}
            </form>
            {importPreview && (
              <div className="settings-import-preview">
                <p ref={previewSummary} tabIndex={-1}>Importing {describePlaces(importPreview)} will replace your current map of {currentPlacesDescription}.</p>
                <div className="settings-import-preview__actions">
                  <button type="button" className="survey-place-link" onClick={copy}>{copyStatus === 'copied' ? 'Backup copied' : 'Copy current backup'}</button>
                  <button type="button" className="settings-import-button" onClick={confirmImport}>Replace my places</button>
                  <button type="button" className="survey-place-link" onClick={() => { setImportPreview(null); codeField.current?.focus(); }}>Cancel</button>
                </div>
                {copyStatus === 'error' && <>
                  <p id="settings-backup-error" className="settings-feedback settings-feedback--error" role="alert">Couldn’t copy automatically. Select the backup code to copy it manually.</p>
                  <div className="settings-code-row">
                  <label className="sr-only" htmlFor="settings-backup-code">Current backup code</label>
                  <input id="settings-backup-code" readOnly aria-describedby="settings-backup-error" value={myShareCode} onFocus={(event) => event.currentTarget.select()} onClick={(event) => event.currentTarget.select()} />
                  </div>
                </>}
              </div>
            )}
            {importStatus === 'error' && <p className="settings-feedback settings-feedback--error" role="alert">This code could not be read. Check that you copied the whole code and try again.</p>}
            {importStatus === 'success' && <p className="settings-feedback" role="status">Your places were imported.</p>}
          </div>
        </section>
        <section className="settings-section settings-danger"><div className="settings-section-title"><h3>Clear your data</h3><p>Remove your places and saved comparison groups from this browser.</p></div>{!isConfirmingClear ? <button className="settings-clear-button" onClick={() => setIsConfirmingClear(true)}>Clear all data</button> : <div className="settings-confirm"><p><AlertCircle size={17} /> This cannot be undone. Export your map first if you need a backup.</p><label className="settings-field-label" htmlFor="settings-clear-confirm">Type CLEAR to confirm</label><div><input id="settings-clear-confirm" value={clearConfirmInput} onChange={event => setClearConfirmInput(event.target.value)} /><button disabled={clearConfirmInput !== 'CLEAR'} onClick={handleClearAllData}>Delete data</button></div><button className="settings-cancel" onClick={() => { setIsConfirmingClear(false); setClearConfirmInput(''); }}>Cancel</button></div>}</section>
      </div><footer className="settings-footer">VisitedPlaces · v{__APP_VERSION__}</footer>
    </div>
  </>, document.body);
};
