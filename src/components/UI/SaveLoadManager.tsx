import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LocalStoragePersistence } from '../../persistence/localStoragePersistence';
import { useGameStore } from '../../store/gameStore';
import { LcarsBand, LcarsPanel, LcarsPill, LcarsInput, LcarsReadout } from './Lcars';
import './SaveLoadManager.css';

type Mode = 'save' | 'load';

interface Props {
  open: boolean;
  mode: Mode;
  onClose: () => void;
}

export default function SaveLoadManager({ open, mode, onClose }: Props) {
  const [saves, setSaves] = useState<Array<{ id: string; name: string; updatedAt: string }>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const persistence = useMemo(() => new LocalStoragePersistence(), []);

  const refresh = useCallback(async () => {
    const list = await persistence.listSaves();
    setSaves(list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
    if (list.length > 0) setSelectedId(list[0].id);
    else setSelectedId(null);
  }, [persistence]);

  useEffect(() => {
    if (!open) return;
    void refresh();
  }, [open, refresh]);

  async function handlePrimary() {
    try {
      setBusy(true);
      if (mode === 'save') {
        const n = name.trim() || 'Manual Save';
        await useGameStore.getState().saveCurrentGame(n);
        await refresh();
        setName('');
      } else {
        if (!selectedId) return;
        await useGameStore.getState().loadGameById(selectedId);
        onClose();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this saved game?')) return;
    setBusy(true);
    try {
      await useGameStore.getState().deleteGameById(id);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleExport(id: string) {
    const json = await useGameStore.getState().exportGameById(id);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `otdc-save-${id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const json = ev.target?.result as string;
          await useGameStore.getState().importGameFromJson(json);
          await refresh();
        } catch (err) {
          alert('Failed to import: ' + (err instanceof Error ? err.message : 'Unknown error'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  if (!open) return null;

  return (
    <div className="lcars-backdrop" onClick={onClose}>
      <LcarsPanel className="slm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="slm-header">
          <LcarsBand
            label={mode === 'save' ? 'SAVE GAME' : 'LOAD GAME'}
            color="var(--lcars-orange)"
            style={{ flex: 1 }}
          />
          <LcarsPill onClick={onClose} color="var(--lcars-rose)" className="slm-close">
            ×
          </LcarsPill>
        </div>

        {mode === 'save' && (
          <div className="slm-save-row">
            <LcarsInput
              placeholder="Save name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <LcarsPill disabled={busy} onClick={handlePrimary} color="var(--lcars-cyan)">
              SAVE
            </LcarsPill>
          </div>
        )}

        <div className="slm-list lcars-scrollbar">
          {saves.length === 0 ? (
            <div className="slm-empty">No saved games yet</div>
          ) : (
            saves.map((s) => (
              <LcarsReadout
                key={s.id}
                className={'slm-item ' + (selectedId === s.id ? 'selected' : '')}
                onClick={() => setSelectedId(s.id)}
                style={selectedId === s.id ? {
                  outline: '2px solid var(--lcars-cyan)',
                  outlineOffset: '2px'
                } : {}}
              >
                <div className="slm-item-main">
                  <div className="slm-name">{s.name}</div>
                  <div className="slm-date">{new Date(s.updatedAt).toLocaleString()}</div>
                </div>
                <div className="slm-actions">
                  <LcarsPill onClick={(e) => { e.stopPropagation(); void handleExport(s.id); }} color="var(--lcars-violet)">
                    EXPORT
                  </LcarsPill>
                  <LcarsPill onClick={(e) => { e.stopPropagation(); void handleDelete(s.id); }} color="var(--lcars-salmon)" className="danger">
                    DELETE
                  </LcarsPill>
                </div>
              </LcarsReadout>
            ))
          )}
        </div>

        <div className="slm-footer">
          <LcarsPill onClick={handleImport} color="var(--lcars-violet)">
            IMPORT FROM FILE
          </LcarsPill>
          {mode === 'load' && (
            <LcarsPill disabled={busy || !selectedId} onClick={handlePrimary} color="var(--lcars-cyan)">
              LOAD SELECTED
            </LcarsPill>
          )}
        </div>
      </LcarsPanel>
    </div>
  );
}
