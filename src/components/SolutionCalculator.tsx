// Ерітінді есептегіші компоненті
import React, { useState } from 'react'
import {
  calculateSolution,
  convertVolumeToLiters,
} from '../utils/ChemicalCalculations'
import { SolutionResult } from '../types'
import { COMMON_COMPOUNDS, calculateMolarMass } from '../utils/MolarMasses'

const SolutionCalculator: React.FC = () => {
  const [soluteMass, setSoluteMass] = useState('')
  const [molarMass, setMolarMass] = useState('')
  const [volume, setVolume] = useState('')
  const [volumeUnit, setVolumeUnit] = useState<'мл' | 'л'>('мл')
  const [solventMass, setSolventMass] = useState('')
  const [compound, setCompound] = useState('')
  const [result, setResult] = useState<SolutionResult | null>(null)
  const [error, setError] = useState('')

  // Қосылысты таңдау
  const handleCompoundChange = (selectedCompound: string) => {
    setCompound(selectedCompound)
    if (
      selectedCompound &&
      COMMON_COMPOUNDS[selectedCompound as keyof typeof COMMON_COMPOUNDS]
    ) {
      setMolarMass(
        COMMON_COMPOUNDS[
          selectedCompound as keyof typeof COMMON_COMPOUNDS
        ].toString(),
      )
    } else if (selectedCompound) {
      try {
        const calculatedMass = calculateMolarMass(selectedCompound)
        setMolarMass(calculatedMass.toString())
      } catch (err) {
        setMolarMass('')
      }
    } else {
      setMolarMass('')
    }
  }

  // Есептеу
  const handleCalculate = () => {
    try {
      // Енгізілген деректерді тексеру
      const soluteMassNum = parseFloat(soluteMass)
      const molarMassNum = parseFloat(molarMass)
      const volumeNum = parseFloat(volume)

      if (isNaN(soluteMassNum) || soluteMassNum <= 0) {
        setError('Еріген заттың массасы дұрыс емес')
        return
      }

      if (isNaN(molarMassNum) || molarMassNum <= 0) {
        setError('Молярлық масса дұрыс емес')
        return
      }

      if (isNaN(volumeNum) || volumeNum <= 0) {
        setError('Ерітіндінің көлемі дұрыс емес')
        return
      }

      // Еріткіш массасын тексеру (міндетті емес)
      let solventMassNum: number | undefined
      if (solventMass.trim()) {
        solventMassNum = parseFloat(solventMass)
        if (isNaN(solventMassNum) || solventMassNum < 0) {
          setError('Еріткіштің массасы дұрыс емес')
          return
        }
      }

      // Көлемді литрге айналдыру
      const volumeLiters = convertVolumeToLiters(volumeNum, volumeUnit)

      const calculationResult = calculateSolution(
        soluteMassNum,
        molarMassNum,
        volumeLiters,
        solventMassNum,
      )

      setResult(calculationResult)
      setError('')
    } catch (err) {
      setError('Есептеу қатесі: ' + (err as Error).message)
    }
  }

  // Мысалмен толтыру
  const fillExample = () => {
    setCompound('NaCl')
    setSoluteMass('5.85')
    setMolarMass('58.44')
    setVolume('100')
    setVolumeUnit('мл')
    setSolventMass('94.15')
  }

  // Нәтижені көшіру
  const copyResult = () => {
    if (!result) return

    let text = `Ерітінді есептеу нәтижесі:\n\n`
    text += `Еріген зат: ${compound || 'Белгісіз'}\n`
    text += `Еріген зат массасы: ${soluteMass} г\n`
    text += `Молярлық масса: ${molarMass} г/моль\n`
    text += `Көлем: ${volume} ${volumeUnit}\n`
    text += `Зат мөлшері: ${result.moles.toFixed(4)} моль\n`
    text += `Молярлық: ${result.molarity.toFixed(3)} моль/л\n`
    if (result.massPercent) {
      text += `Массалық үлес: ${result.massPercent.toFixed(2)}%\n`
    }

    navigator.clipboard.writeText(text)
    alert('Нәтиже көшірілді!')
  }

  return (
    <div className="calculator-section">
      <h2>🥤 Ерітінді есептері</h2>

      <div className="input-group">
        <label htmlFor="compound">Қосылыс формуласы (міндетті емес):</label>
        <select
          id="compound"
          value={compound}
          onChange={e => handleCompoundChange(e.target.value)}
          className="compound-select"
        >
          <option value="">Қосылысты таңдаңыз немесе енгізіңіз</option>
          {Object.keys(COMMON_COMPOUNDS).map(comp => (
            <option key={comp} value={comp}>
              {comp}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={compound}
          onChange={e => handleCompoundChange(e.target.value)}
          placeholder="Мысал: NaCl, CaCO3"
          className="compound-input"
        />
      </div>

      <div className="input-group">
        <label htmlFor="solute-mass">Еріген заттың массасы (г):</label>
        <input
          id="solute-mass"
          type="number"
          min="0"
          step="0.01"
          value={soluteMass}
          onChange={e => setSoluteMass(e.target.value)}
          placeholder="Еріген зат массасы"
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="molar-mass">Молярлық масса (г/моль):</label>
        <input
          id="molar-mass"
          type="number"
          min="0"
          step="0.001"
          value={molarMass}
          onChange={e => setMolarMass(e.target.value)}
          placeholder="Молярлық масса"
          required
        />
      </div>

      <div className="input-group">
        <label htmlFor="volume">Ерітіндінің көлемі:</label>
        <div className="volume-input-group">
          <input
            id="volume"
            type="number"
            min="0"
            step="0.1"
            value={volume}
            onChange={e => setVolume(e.target.value)}
            placeholder="Көлем"
            required
          />
          <select
            value={volumeUnit}
            onChange={e => setVolumeUnit(e.target.value as 'мл' | 'л')}
            className="unit-select"
          >
            <option value="мл">мл</option>
            <option value="л">л</option>
          </select>
        </div>
      </div>

      <div className="input-group">
        <label htmlFor="solvent-mass">
          Еріткіштің массасы (г) - міндетті емес:
        </label>
        <input
          id="solvent-mass"
          type="number"
          min="0"
          step="0.01"
          value={solventMass}
          onChange={e => setSolventMass(e.target.value)}
          placeholder="Массалық үлесті есептеу үшін"
        />
      </div>

      <div className="button-group">
        <button onClick={handleCalculate} className="calculate-button">
          Есептеу
        </button>
        <button onClick={fillExample} className="example-button">
          Мысалмен толтыру
        </button>
      </div>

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
              <strong>Зат мөлшері:</strong> {result.moles.toFixed(4)} моль
            </div>
            <div className="result-item">
              <strong>Молярлық:</strong> {result.molarity.toFixed(3)} моль/л
            </div>
            {result.massPercent && (
              <div className="result-item">
                <strong>Массалық үлес:</strong> {result.massPercent.toFixed(2)}%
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

          <div className="formulas-section">
            <h4>Қолданылған формулалар:</h4>
            <div className="formula-item">
              <strong>Зат мөлшері:</strong> n = m / M
            </div>
            <div className="formula-item">
              <strong>Молярлық:</strong> C = n / V
            </div>
            {result.massPercent && (
              <div className="formula-item">
                <strong>Массалық үлес:</strong> ω = (m_зат / m_ерітінді) × 100%
              </div>
            )}
          </div>
        </div>
      )}

      <div className="info-section">
        <h4>💡 Ақпарат:</h4>
        <ul>
          <li>
            <strong>Молярлық (C)</strong> - 1 литр ерітіндідегі еріген заттың
            моль саны
          </li>
          <li>
            <strong>Массалық үлес (ω)</strong> - еріген заттың жалпы ерітінді
            массасындағы үлесі
          </li>
          <li>
            <strong>Зат мөлшері (n)</strong> - заттың молекулалар санының
            Авогадро санына қатынасы
          </li>
        </ul>
      </div>
    </div>
  )
}

export default SolutionCalculator
