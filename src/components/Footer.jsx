import { useTheme } from '../context/theme-context';
import ThemeSelector from './ThemeSelector';

export default function Footer({ soundEnabled, onToggleSound }) {
  const { theme } = useTheme();

  return (
    <footer style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem 2rem',
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
    }}>
      <div style={{
        display: 'flex',
        gap: '1rem',
        fontSize: '0.7rem',
        color: theme.text,
      }}>
        <span>
          <kbd style={{
            background: theme.surface,
            padding: '2px 6px',
            borderRadius: '3px',
            border: `1px solid ${theme.border}`,
            fontSize: '0.65rem',
          }}>tab</kbd> restart
        </span>
        <span>
          <kbd style={{
            background: theme.surface,
            padding: '2px 6px',
            borderRadius: '3px',
            border: `1px solid ${theme.border}`,
            fontSize: '0.65rem',
          }}>ctrl</kbd> + <kbd style={{
            background: theme.surface,
            padding: '2px 6px',
            borderRadius: '3px',
            border: `1px solid ${theme.border}`,
            fontSize: '0.65rem',
          }}>backspace</kbd> delete word
        </span>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <button
          onClick={onToggleSound}
          aria-pressed={!!soundEnabled}
          style={{
            background: theme.surface, color: soundEnabled ? theme.accent : theme.text,
            border: `1px solid ${theme.border}`, borderRadius: '6px',
            padding: '6px 12px', fontSize: '0.75rem',
            fontFamily: 'inherit', cursor: 'pointer',
          }}
        >
          sound {soundEnabled ? 'on' : 'off'}
        </button>
        <ThemeSelector />
      </div>
    </footer>
  );
}
