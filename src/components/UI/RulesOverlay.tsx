import React, { useState, useEffect } from 'react';
import { LcarsBand, LcarsPanel } from './Lcars';
import { RULE_SECTIONS } from '../../content/rulesContent';
import './RulesOverlay.css';

interface Props {
  open: boolean;
  onClose: () => void;
}

const SECTION_COLORS = [
  'var(--lcars-orange)',
  'var(--lcars-peach)',
  'var(--lcars-violet)',
  'var(--lcars-cyan)',
  'var(--lcars-gold)',
];

export default function RulesOverlay({ open, onClose }: Props) {
  const [activeSection, setActiveSection] = useState(RULE_SECTIONS[0].id);

  // Handle ESC key
  useEffect(() => {
    if (!open) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const currentSection = RULE_SECTIONS.find(s => s.id === activeSection) || RULE_SECTIONS[0];

  return (
    <div className="rules-backdrop" onClick={onClose}>
      <div className="rules-overlay" onClick={(e) => e.stopPropagation()}>
        {/* Sidebar Navigation */}
        <aside className="rules-sidebar">
          <LcarsBand
            color="var(--lcars-orange)"
            label="GAME RULES"
            rightCap={false}
            style={{ marginBottom: '16px' }}
          />
          <div className="rules-nav">
            {RULE_SECTIONS.map((section, idx) => (
              <LcarsBand
                key={section.id}
                color={SECTION_COLORS[idx % SECTION_COLORS.length]}
                label={section.title}
                rightCap={false}
                onClick={() => setActiveSection(section.id)}
                className={activeSection === section.id ? 'active' : ''}
                style={{
                  cursor: 'pointer',
                  opacity: activeSection === section.id ? 1 : 0.7,
                  marginBottom: '8px',
                }}
              />
            ))}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="rules-main">
          {/* Header */}
          <div className="rules-header">
            <LcarsBand
              color="var(--lcars-violet)"
              label={currentSection.title.toUpperCase()}
              style={{ flex: 1 }}
            />
            <button className="rules-close" onClick={onClose}>
              ×
            </button>
          </div>

          {/* Content Panel */}
          <LcarsPanel className="rules-content-panel">
            <div className="rules-content">
              {currentSection.content}
            </div>
          </LcarsPanel>
        </div>
      </div>
    </div>
  );
}

