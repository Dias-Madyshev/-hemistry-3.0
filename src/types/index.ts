// Химиялық есептер калькуляторы - типтер
export interface Compound {
  formula: string
  coefficient: number
  molarMass: number
  mass?: number
  moles?: number
}

export interface ReactionData {
  equation: string
  reactants: Compound[]
  products: Compound[]
}

export interface LimitingReagentResult {
  limitingReagent: string
  theoreticalYield: number
  percentYield?: number
  calculations: CalculationStep[]
}

export interface SolutionResult {
  molarity: number
  massPercent?: number
  moles: number
  calculations: CalculationStep[]
}

export interface CalculationStep {
  formula: string
  calculation: string
  result: string
  description: string
}

export interface Element {
  symbol: string
  molarMass: number
  nameKz: string
}
