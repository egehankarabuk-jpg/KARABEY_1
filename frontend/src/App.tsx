import { useState } from 'react'
import Header from '@/components/Header/Header'
import TaskDashboard from '@/pages/TaskDashboard/TaskDashboard'
import PlanView from '@/pages/PlanView/PlanView'
import styles from './App.module.css'

type Page = 'dashboard' | 'plan'

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  return (
    <div className={styles.app}>
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className={styles.main}>
        {currentPage === 'dashboard' && (
          <TaskDashboard onNavigateToPlan={() => setCurrentPage('plan')} />
        )}
        {currentPage === 'plan' && <PlanView />}
      </main>
    </div>
  )
}
