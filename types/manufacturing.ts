export interface ProductionLine {
  id: string
  name: string
  output: number
  targetOutput: number
  efficiency: number
  defectRate: number
  temperature: number
  temperatureNormal: {
    min: number
    max: number
  }
  vibration: number
  vibrationThreshold: number
  lastMaintenance: Date
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL' | 'OFFLINE'
}

export interface MaintenancePrediction {
  lineId: string
  nextMaintenance: string
  riskScore: number
  estimatedDowntime: number
  recommendation: string
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
}

export interface QualityMetrics {
  passRate: number
  defectRate: number
  commonDefects: {
    type: string
    percentage: number
    trend: 'INCREASING' | 'DECREASING' | 'STABLE'
  }[]
  qualityScore: number
}

export interface Anomaly {
  id: string
  lineId: string
  type: 'TEMPERATURE' | 'VIBRATION' | 'OUTPUT' | 'QUALITY'
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  detectedAt: Date
  value: number
  normalRange: {
    min: number
    max: number
  }
  description: string
  suggestedAction: string
}

export interface ProductionMetrics {
  timestamp: Date
  lines: ProductionLine[]
  overallEfficiency: number
  totalOutput: number
  totalDefects: number
  anomalies: Anomaly[]
  predictions: MaintenancePrediction[]
}