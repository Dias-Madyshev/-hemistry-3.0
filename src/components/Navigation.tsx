// Навигация компоненті
import React from 'react'

interface NavigationProps {
  activeTab: 'limiting' | 'solution'
  onTabChange: (tab: 'limiting' | 'solution') => void
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="navigation">
      <button
        className={`nav-button ${activeTab === 'limiting' ? 'active' : ''}`}
        onClick={() => onTabChange('limiting')}
      >
        🧪 Шекті реагент
      </button>
      <button
        className={`nav-button ${activeTab === 'solution' ? 'active' : ''}`}
        onClick={() => onTabChange('solution')}
      >
        🥤 Ерітінді есептері
      </button>
    </nav>
  )
}

export default Navigation
