import styles from './Header.module.css'

interface HeaderProps {
  currentPage: 'dashboard' | 'plan'
  onNavigate: (page: 'dashboard' | 'plan') => void
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <h1 className={styles.title}>Task Planner</h1>
        <nav className={styles.nav}>
          <button
            className={`${styles.navLink} ${currentPage === 'dashboard' ? styles.active : ''}`}
            onClick={() => onNavigate('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`${styles.navLink} ${currentPage === 'plan' ? styles.active : ''}`}
            onClick={() => onNavigate('plan')}
          >
            Plans
          </button>
        </nav>
      </div>
    </header>
  )
}
