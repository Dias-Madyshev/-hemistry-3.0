// Химиялық есептеулер - шекті реагент және ерітінді есептері
import {
  ReactionData,
  Compound,
  LimitingReagentResult,
  SolutionResult,
  CalculationStep,
} from '../types'

// Шекті реагентті табу және есептеулер жасау
export function calculateLimitingReagent(
  reactionData: ReactionData,
  masses: { [formula: string]: number },
  practicalMass?: number,
): LimitingReagentResult {
  const calculations: CalculationStep[] = []

  // 1. Массаларды мольге айналдыру
  calculations.push({
    formula: 'n = m / M',
    calculation: 'Зат мөлшері = Масса / Молярлық масса',
    result: '',
    description: '1-қадам: Массаларды мольге айналдыру',
  })

  const reactantsWithMoles: Compound[] = reactionData.reactants.map(
    reactant => {
      const mass = masses[reactant.formula] || 0
      const moles = mass / reactant.molarMass

      calculations.push({
        formula: `n(${reactant.formula}) = ${mass} г / ${reactant.molarMass} г/моль`,
        calculation: `n(${reactant.formula}) = ${mass} / ${reactant.molarMass}`,
        result: `${moles.toFixed(4)} моль`,
        description: `${reactant.formula} үшін зат мөлшері`,
      })

      return {
        ...reactant,
        mass,
        moles,
      }
    },
  )

  // 2. Шекті реагентті табу
  calculations.push({
    formula: 'n_реакция = n_факт / коэффициент',
    calculation: '',
    result: '',
    description: '2-қадам: Әр реагент үшін реакция мөлшерін есептеу',
  })

  let limitingReagent = ''
  let minReactionMoles = Infinity

  for (const reactant of reactantsWithMoles) {
    const reactionMoles = reactant.moles! / reactant.coefficient

    calculations.push({
      formula: `n_реакция(${reactant.formula}) = ${reactant.moles!.toFixed(
        4,
      )} / ${reactant.coefficient}`,
      calculation: `${reactant.moles!.toFixed(4)} / ${reactant.coefficient}`,
      result: `${reactionMoles.toFixed(4)} моль`,
      description: `${reactant.formula} үшін реакция мөлшері`,
    })

    if (reactionMoles < minReactionMoles) {
      minReactionMoles = reactionMoles
      limitingReagent = reactant.formula
    }
  }

  calculations.push({
    formula: '',
    calculation: '',
    result: `Шекті реагент: ${limitingReagent}`,
    description: 'Ең аз мәні бар реагент - шекті реагент',
  })

  // 3. Теориялық шығымды есептеу (бірінші өнім үшін)
  const firstProduct = reactionData.products[0]
  const theoreticalMoles = minReactionMoles * firstProduct.coefficient
  const theoreticalYield = theoreticalMoles * firstProduct.molarMass

  calculations.push({
    formula: 'n_теория = n_шекті × коэффициент_өнім',
    calculation: `n_теория(${
      firstProduct.formula
    }) = ${minReactionMoles.toFixed(4)} × ${firstProduct.coefficient}`,
    result: `${theoreticalMoles.toFixed(4)} моль`,
    description: '3-қадам: Теориялық өнім мөлшері',
  })

  calculations.push({
    formula: 'm_теория = n × M',
    calculation: `m_теория(${
      firstProduct.formula
    }) = ${theoreticalMoles.toFixed(4)} × ${firstProduct.molarMass}`,
    result: `${theoreticalYield.toFixed(3)} г`,
    description: 'Теориялық шығым массасы',
  })

  // 4. Пайыздық шығым (егер практикалық масса берілсе)
  let percentYield: number | undefined

  if (practicalMass !== undefined && practicalMass > 0) {
    percentYield = (practicalMass / theoreticalYield) * 100

    calculations.push({
      formula: 'η = (m_тәжірибелік / m_теориялық) × 100%',
      calculation: `η = (${practicalMass} / ${theoreticalYield.toFixed(
        3,
      )}) × 100%`,
      result: `${percentYield.toFixed(1)}%`,
      description: 'Пайыздық шығым есептеу',
    })
  }

  return {
    limitingReagent,
    theoreticalYield,
    percentYield,
    calculations,
  }
}

// Ерітінді есептері
export function calculateSolution(
  soluteMass: number,
  molarMass: number,
  volumeLiters: number,
  solventMass?: number,
): SolutionResult {
  const calculations: CalculationStep[] = []

  // 1. Зат мөлшерін есептеу
  const moles = soluteMass / molarMass

  calculations.push({
    formula: 'n = m / M',
    calculation: `n = ${soluteMass} г / ${molarMass} г/моль`,
    result: `${moles.toFixed(4)} моль`,
    description: 'Еріген заттың мөлшері',
  })

  // 2. Молярлықты есептеу
  const molarity = moles / volumeLiters

  calculations.push({
    formula: 'C = n / V',
    calculation: `C = ${moles.toFixed(4)} моль / ${volumeLiters} л`,
    result: `${molarity.toFixed(3)} моль/л`,
    description: 'Ерітіндінің молярлығы',
  })

  // 3. Массалық үлесті есептеу (егер еріткіш массасы берілсе)
  let massPercent: number | undefined

  if (solventMass !== undefined) {
    const totalMass = soluteMass + solventMass
    massPercent = (soluteMass / totalMass) * 100

    calculations.push({
      formula: 'ω = (m_зат / m_ерітінді) × 100%',
      calculation: `ω = (${soluteMass} / ${totalMass}) × 100%`,
      result: `${massPercent.toFixed(2)}%`,
      description: 'Еріген заттың массалық үлесі',
    })
  }

  return {
    molarity,
    massPercent,
    moles,
    calculations,
  }
}

// Көлемді мл-ден л-ге айналдыру
export function convertVolumeToLiters(volume: number, unit: string): number {
  if (unit === 'мл') {
    return volume / 1000
  } else if (unit === 'л') {
    return volume
  }
  throw new Error('Көлем өлшем бірлігі дұрыс емес')
}

// Есептеу нәтижелерін форматтау
export function formatResult(value: number, unit: string): string {
  if (unit === '%') {
    return `${value.toFixed(1)}%`
  } else if (unit === 'г') {
    return `${value.toFixed(3)} г`
  } else if (unit === 'моль/л') {
    return `${value.toFixed(3)} моль/л`
  } else if (unit === 'моль') {
    return `${value.toFixed(4)} моль`
  }
  return `${value.toFixed(3)} ${unit}`
}
