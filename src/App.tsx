// Химиялық есептер калькуляторы - басты компонент
import React, { useState } from 'react'
import Navigation from './components/Navigation'
import LimitingReagent from './components/LimitingReagent'
import SolutionCalculator from './components/SolutionCalculator'
import './styles/App.css'

function App() {
  const [activeTab, setActiveTab] = useState<'limiting' | 'solution'>(
    'limiting',
  )

  return (
    <div className="App">
      <header className="app-header">
        <h1 className="app-title">⚗️ Химиялық есептер калькуляторы</h1>
        <p className="app-subtitle">
          Шекті реагент, пайыздық шығым және ерітінді есептері
        </p>
      </header>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      <main>
        {activeTab === 'limiting' && <LimitingReagent />}
        {activeTab === 'solution' && <SolutionCalculator />}
      </main>

      <footer
        style={{
          textAlign: 'center',
          marginTop: '40px',
          padding: '20px',
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: '0.9rem',
        }}
      >
        <p>© 2024 Химиялық есептер калькуляторы | Қазақша химия есептері</p>
        <p>Барлық формулалар мен есептеулер химия ғылымына негізделген</p>
      </footer>
    </div>
  )
}

export default App
