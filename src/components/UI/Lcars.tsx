import React from 'react';
import './lcars.css';

type BandProps = React.HTMLAttributes<HTMLDivElement> & {
  color?: string;
  label?: string;
  rightCap?: boolean;
};

export const LcarsBand: React.FC<BandProps> = ({
  color = 'var(--lcars-orange)',
  label,
  rightCap = true,
  style,
  className = '',
  ...rest
}) => (
  <div
    className={`lcars-band ${rightCap ? '' : 'left-cap'} ${className}`}
    style={{
      background: color,
      ...style,
    }}
    {...rest}
  >
    {label}
  </div>
);

type PillProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: string;
};

export const LcarsPill: React.FC<PillProps> = ({
  color = 'var(--lcars-violet)',
  style,
  children,
  ...rest
}) => (
  <button
    className="lcars-pill"
    style={{ background: color, ...style }}
    {...rest}
  >
    {children}
  </button>
);

type PanelProps = React.HTMLAttributes<HTMLDivElement>;

export const LcarsPanel: React.FC<PanelProps> = ({ children, ...rest }) => (
  <section className="lcars-panel" {...rest}>
    {children}
  </section>
);

type ReadoutProps = React.HTMLAttributes<HTMLDivElement>;

export const LcarsReadout: React.FC<ReadoutProps> = ({ children, ...rest }) => (
  <div className="lcars-readout" {...rest}>
    {children}
  </div>
);

type RailProps = React.HTMLAttributes<HTMLDivElement>;

export const LcarsRail: React.FC<RailProps> = ({ children, className = '', ...rest }) => (
  <div className={`lcars-rail ${className}`} {...rest}>
    {children}
  </div>
);

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  color?: string;
};

export const LcarsInput: React.FC<InputProps> = ({
  color = 'var(--lcars-cyan)',
  className = '',
  style,
  ...rest
}) => (
  <input
    className={`lcars-input ${className}`}
    style={{ borderColor: color, ...style }}
    {...rest}
  />
);

