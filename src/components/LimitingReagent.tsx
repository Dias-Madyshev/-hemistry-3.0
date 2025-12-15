// Шекті реагент есептегіші компоненті
import React, { useState } from 'react'
import {
  parseChemicalEquation,
  validateEquation,
  SAMPLE_EQUATIONS,
} from '../utils/ChemicalEquationParser'
import { calculateLimitingReagent } from '../utils/ChemicalCalculations'
import { ReactionData, LimitingReagentResult } from '../types'

const LimitingReagent: React.FC = () => {
  const [equation, setEquation] = useState('')
  const [masses, setMasses] = useState<{ [key: string]: string }>({})
  const [practicalMass, setPracticalMass] = useState('')
  const [result, setResult] = useState<LimitingReagentResult | null>(null)
  const [error, setError] = useState('')
  const [reactionData, setReactionData] = useState<ReactionData | null>(null)

  // Теңдеуді парсинг жасау
  const handleEquationChange = (value: string) => {
    setEquation(value)
    setError('')
    setResult(null)

    if (value.trim()) {
      try {
        const parsed = parseChemicalEquation(value)
        if (validateEquation(parsed)) {
          setReactionData(parsed)
          // Реагенттер үшін масса полей жасау
          const newMasses: { [key: string]: string } = {}
          parsed.reactants.forEach(reactant => {
            newMasses[reactant.formula] = masses[reactant.formula] || ''
          })
          setMasses(newMasses)
        } else {
          setError('Теңдеу дұрыс емес')
          setReactionData(null)
        }
      } catch (err) {
        setError('Теңдеуді парсинг жасау қатесі: ' + (err as Error).message)
        setReactionData(null)
      }
    } else {
      setReactionData(null)
    }
  }

  // Массаны өзгерту
  const handleMassChange = (formula: string, value: string) => {
    setMasses(prev => ({
      ...prev,
      [formula]: value,
    }))
  }

  // Есептеу
  const handleCalculate = () => {
    if (!reactionData) {
      setError('Алдымен теңдеуді енгізіңіз')
      return
    }

    try {
      // Массаларды тексеру
      const numericMasses: { [key: string]: number } = {}
      let hasValidMass = false

      for (const reactant of reactionData.reactants) {
        const massStr = masses[reactant.formula]
        if (massStr && massStr.trim()) {
          const mass = parseFloat(massStr.trim())
          if (isNaN(mass) || mass <= 0) {
            setError(`${reactant.formula} үшін дұрыс масса енгізіңіз`)
            return
          }
          numericMasses[reactant.formula] = mass
          hasValidMass = true
        } else {
          numericMasses[reactant.formula] = 0
        }
      }

      if (!hasValidMass) {
        setError('Кемінде бір реагент үшін масса енгізіңіз')
        return
      }

      // Практикалық массаны тексеру
      let practicalMassNum: number | undefined
      if (practicalMass.trim()) {
        practicalMassNum = parseFloat(practicalMass.trim())
        if (isNaN(practicalMassNum) || practicalMassNum < 0) {
          setError('Практикалық масса дұрыс емес')
          return
        }
      }

      const calculationResult = calculateLimitingReagent(
        reactionData,
        numericMasses,
        practicalMassNum,
      )

      setResult(calculationResult)
      setError('')
    } catch (err) {
      setError('Есептеу қатесі: ' + (err as Error).message)
    }
  }

  // Мысалмен толтыру
  const fillExample = () => {
    const exampleEquation = 'CaCO3 + 2HCl → CaCl2 + H2O + CO2'
    setEquation(exampleEquation)
    handleEquationChange(exampleEquation)
    setTimeout(() => {
      setMasses({
        CaCO3: '10',
        HCl: '5',
      })
      setPracticalMass('8.5')
    }, 100)
  }

  // Кездейсоқ теңдеу
  const fillRandomExample = () => {
    const randomEquation =
      SAMPLE_EQUATIONS[Math.floor(Math.random() * SAMPLE_EQUATIONS.length)]
    setEquation(randomEquation)
    handleEquationChange(randomEquation)
  }

  // Нәтижені көшіру
  const copyResult = () => {
    if (!result) return

    let text = `Шекті реагент есептеу нәтижесі:\n\n`
    text += `Теңдеу: ${equation}\n`
    text += `Шекті реагент: ${result.limitingReagent}\n`
    text += `Теориялық шығым: ${result.theoreticalYield.toFixed(3)} г\n`
    if (result.percentYield) {
      text += `Пайыздық шығым: ${result.percentYield.toFixed(1)}%\n`
    }

    navigator.clipboard.writeText(text)
    alert('Нәтиже көшірілді!')
  }

  return (
    <div className="calculator-section">
      <h2>🧪 Шекті реагент және пайыздық шығым</h2>

      <div className="input-group">
        <label htmlFor="equation">Химиялық теңдеу:</label>
        <input
          id="equation"
          type="text"
          value={equation}
          onChange={e => handleEquationChange(e.target.value)}
          placeholder="Мысал: CaCO3 + 2HCl → CaCl2 + H2O + CO2"
          className="equation-input"
        />
        <div className="button-group">
          <button onClick={fillExample} className="example-button">
            Мысалмен толтыру
          </button>
          <button onClick={fillRandomExample} className="example-button">
            Кездейсоқ теңдеу
          </button>
        </div>
      </div>

      {reactionData && (
        <div className="reactants-section">
          <h3>Реагенттердің массалары (г):</h3>
          {reactionData.reactants.map(reactant => (
            <div key={reactant.formula} className="mass-input-group">
              <label htmlFor={`mass-${reactant.formula}`}>
                {reactant.coefficient > 1 ? `${reactant.coefficient}` : ''}
                {reactant.formula}
                <span className="molar-mass">
                  (M = {reactant.molarMass} г/моль)
                </span>
                :
              </label>
              <input
                id={`mass-${reactant.formula}`}
                type="number"
                min="0"
                step="0.1"
                value={masses[reactant.formula] || ''}
                onChange={e =>
                  handleMassChange(reactant.formula, e.target.value)
                }
                placeholder="Масса (г)"
              />
            </div>
          ))}
        </div>
      )}

      {reactionData && reactionData.products.length > 0 && (
        <div className="input-group">
          <label htmlFor="practical-mass">
            Практикалық масса {reactionData.products[0].formula} (г) - міндетті
            емес:
          </label>
          <input
            id="practical-mass"
            type="number"
            min="0"
            step="0.1"
            value={practicalMass}
            onChange={e => setPracticalMass(e.target.value)}
            placeholder="Тәжірибелік жолмен алынған масса"
          />
        </div>
      )}

      <button
        onClick={handleCalculate}
        className="calculate-button"
        disabled={!reactionData}
      >
        Есептеу
      </button>

      {error && <div className="error-message">⚠️ {error}</div>}

      {result && (
        <div className="result-section">
          <div className="result-header">
            <h3>📊 Есептеу нәтижесі</h3>
            <button onClick={copyResult} className="copy-button">
              📋 Көшіру
            </button>
          </div>

          <div className="result-summary">
            <div className="result-item">
              <strong>Шекті реагент:</strong> {result.limitingReagent}
            </div>
            <div className="result-item">
              <strong>Теориялық шығым:</strong>{' '}
              {result.theoreticalYield.toFixed(3)} г
            </div>
            {result.percentYield && (
              <div className="result-item">
                <strong>Пайыздық шығым:</strong>{' '}
                {result.percentYield.toFixed(1)}%
              </div>
            )}
          </div>

          <div className="calculations-detail">
            <h4>Есептеу қадамдары:</h4>
            {result.calculations.map((step, index) => (
              <div key={index} className="calculation-step">
                <div className="step-description">{step.description}</div>
                {step.formula && (
                  <div className="step-formula">Формула: {step.formula}</div>
                )}
                {step.calculation && (
                  <div className="step-calculation">{step.calculation}</div>
                )}
                {step.result && (
                  <div className="step-result">{step.result}</div>
                )}
              </div>
            ))}
          </div>

          {reactionData && (
            <div className="compound-table">
              <h4>Қосылыстар кестесі:</h4>
              <table>
                <thead>
                  <tr>
                    <th>Зат</th>
                    <th>Масса (г)</th>
                    <th>Моль</th>
                    <th>Коэффициент</th>
                    <th>Молярлық масса (г/моль)</th>
                  </tr>
                </thead>
                <tbody>
                  {reactionData.reactants.map(reactant => (
                    <tr key={reactant.formula}>
                      <td>{reactant.formula}</td>
                      <td>{masses[reactant.formula] || '0'}</td>
                      <td>
                        {masses[reactant.formula]
                          ? (
                              (parseFloat(masses[reactant.formula]) || 0) /
                              reactant.molarMass
                            ).toFixed(4)
                          : '0.0000'}
                      </td>
                      <td>{reactant.coefficient}</td>
                      <td>{reactant.molarMass}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LimitingReagent
