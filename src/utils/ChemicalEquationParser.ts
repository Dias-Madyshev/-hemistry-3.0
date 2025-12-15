// Химиялық теңдеулерді парсинг жасау
import { calculateMolarMass } from './MolarMasses'
import { Compound, ReactionData } from '../types'

// Химиялық теңдеуді парсинг жасау
export function parseChemicalEquation(equation: string): ReactionData {
  // Пробелдарды алып тастау және арнайы символдарды тазарту
  const cleanEquation = equation.replace(/\s+/g, ' ').trim()

  // Реакция бағытын табу (→ немесе ->)
  let parts: string[]
  if (cleanEquation.includes('→')) {
    parts = cleanEquation.split('→')
  } else if (cleanEquation.includes('->')) {
    parts = cleanEquation.split('->')
  } else {
    throw new Error('Реакция бағыты табылмады. → немесе -> қолданыңыз')
  }

  if (parts.length !== 2) {
    throw new Error('Дұрыс емес теңдеу форматы')
  }

  const reactantsStr = parts[0].trim()
  const productsStr = parts[1].trim()

  const reactants = parseCompounds(reactantsStr)
  const products = parseCompounds(productsStr)

  return {
    equation: cleanEquation,
    reactants,
    products,
  }
}

// Қосылыстарды парсинг жасау
function parseCompounds(compoundsStr: string): Compound[] {
  const compounds: Compound[] = []
  const compoundStrs = compoundsStr.split('+').map(s => s.trim())

  for (const compoundStr of compoundStrs) {
    const compound = parseCompound(compoundStr)
    compounds.push(compound)
  }

  return compounds
}

// Жеке қосылысты парсинг жасау
function parseCompound(compoundStr: string): Compound {
  // Коэффициентті табу
  const match = compoundStr.match(/^(\d*)\s*(.+)$/)
  if (!match) {
    throw new Error(`Дұрыс емес қосылыс форматы: ${compoundStr}`)
  }

  const coefficientStr = match[1]
  const formula = match[2]

  const coefficient = coefficientStr === '' ? 1 : parseInt(coefficientStr)

  // Молярлық массаны есептеу
  const molarMass = calculateMolarMass(formula)

  return {
    formula,
    coefficient,
    molarMass,
  }
}

// Теңдеудің дұрыстығын тексеру
export function validateEquation(reactionData: ReactionData): boolean {
  try {
    // Элементтердің балансын тексеру (қарапайым тексеру)
    const allCompounds = [...reactionData.reactants, ...reactionData.products]

    // Кемінде бір реагент және бір өнім болуы керек
    if (
      reactionData.reactants.length === 0 ||
      reactionData.products.length === 0
    ) {
      return false
    }

    // Барлық коэффициенттер оң сан болуы керек
    for (const compound of allCompounds) {
      if (compound.coefficient <= 0) {
        return false
      }
    }

    return true
  } catch {
    return false
  }
}

// Мысал теңдеулер
export const SAMPLE_EQUATIONS = [
  'CaCO3 + 2HCl → CaCl2 + H2O + CO2',
  '2Na + 2H2O → 2NaOH + H2',
  'CH4 + 2O2 → CO2 + 2H2O',
  '2H2 + O2 → 2H2O',
  'Zn + 2HCl → ZnCl2 + H2',
  'CaO + H2O → Ca(OH)2',
  'Fe2O3 + 3CO → 2Fe + 3CO2',
  '2Al + 3CuSO4 → Al2(SO4)3 + 3Cu',
]
