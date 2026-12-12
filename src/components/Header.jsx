import { motion } from 'framer-motion';
import { useTheme } from '../context/theme-context';

export default function Header({ onShowStats, hasHistory, disabled }) {
  const { theme } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '1.5rem 2rem 0.5rem',
        gap: '0.75rem',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
      }}>
        <span style={{ 
          fontSize: '1.5rem', 
          fontWeight: 700, 
          color: theme.accent,
          letterSpacing: '-0.03em',
        }}>
          type
        </span>
        <span style={{
          fontSize: '1.5rem',
          fontWeight: 300,
          color: theme.text,
          letterSpacing: '-0.03em',
        }}>
          sprint
        </span>
      </div>
      {hasHistory && (
        <button
          onClick={onShowStats}
          disabled={disabled}
          title={disabled ? 'finish the test first' : 'view your stats'}
          style={{
            background: theme.surface, color: theme.text,
            border: `1px solid ${theme.border}`, borderRadius: '6px',
            padding: '6px 12px', fontSize: '0.75rem',
            fontFamily: 'inherit', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
          }}
        >
          stats
        </button>
      )}
    </motion.header>
  );
}
