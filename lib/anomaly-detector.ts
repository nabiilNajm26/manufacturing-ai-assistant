import { ProductionLine, Anomaly } from '@/types/manufacturing'

export interface AnomalyRule {
  id: string
  name: string
  condition: (line: ProductionLine) => boolean
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  type: 'TEMPERATURE' | 'VIBRATION' | 'OUTPUT' | 'QUALITY'
  description: (line: ProductionLine) => string
  suggestedAction: string
}

export class AnomalyDetector {
  private rules: AnomalyRule[] = [
    {
      id: 'vibration-critical',
      name: 'Critical Vibration Level',
      condition: (line) => line.vibration > line.vibrationThreshold * 1.2,
      severity: 'CRITICAL',
      type: 'VIBRATION',
      description: (line) => `Vibration level ${line.vibration.toFixed(1)}mm/s significantly exceeds threshold`,
      suggestedAction: 'IMMEDIATE SHUTDOWN - Inspect bearings and motor alignment'
    },
    {
      id: 'vibration-warning',
      name: 'Elevated Vibration',
      condition: (line) => line.vibration > line.vibrationThreshold && line.vibration <= line.vibrationThreshold * 1.2,
      severity: 'HIGH',
      type: 'VIBRATION',
      description: (line) => `Vibration level ${line.vibration.toFixed(1)}mm/s exceeds normal threshold`,
      suggestedAction: 'Schedule maintenance inspection within 24 hours'
    },
    {
      id: 'temperature-critical',
      name: 'Critical Temperature',
      condition: (line) => line.temperature > line.temperatureNormal.max + 10,
      severity: 'CRITICAL',
      type: 'TEMPERATURE',
      description: (line) => `Temperature ${Math.round(line.temperature)}°C dangerously high`,
      suggestedAction: 'IMMEDIATE SHUTDOWN - Check cooling system and prevent thermal damage'
    },
    {
      id: 'temperature-high',
      name: 'High Temperature Warning',
      condition: (line) => line.temperature > line.temperatureNormal.max && line.temperature <= line.temperatureNormal.max + 10,
      severity: 'HIGH',
      type: 'TEMPERATURE',
      description: (line) => `Operating temperature ${Math.round(line.temperature)}°C above normal range`,
      suggestedAction: 'Inspect cooling system, check airflow and coolant levels'
    },
    {
      id: 'temperature-low',
      name: 'Low Temperature Warning',
      condition: (line) => line.temperature < line.temperatureNormal.min - 5,
      severity: 'MEDIUM',
      type: 'TEMPERATURE',
      description: (line) => `Temperature ${Math.round(line.temperature)}°C unusually low`,
      suggestedAction: 'Check heating system or environmental conditions'
    },
    {
      id: 'output-critical',
      name: 'Severe Output Loss',
      condition: (line) => line.efficiency < 80,
      severity: 'CRITICAL',
      type: 'OUTPUT',
      description: (line) => `Production efficiency ${line.efficiency}% critically low`,
      suggestedAction: 'Investigate mechanical issues, potential equipment failure'
    },
    {
      id: 'output-low',
      name: 'Below Target Output',
      condition: (line) => line.efficiency < 95 && line.efficiency >= 80,
      severity: 'MEDIUM',
      type: 'OUTPUT',
      description: (line) => `Output ${Math.round(line.output)} units/hr below target ${line.targetOutput}`,
      suggestedAction: 'Check for bottlenecks, material supply, or minor mechanical issues'
    },
    {
      id: 'quality-critical',
      name: 'High Defect Rate',
      condition: (line) => line.defectRate > 2.0,
      severity: 'CRITICAL',
      type: 'QUALITY',
      description: (line) => `Defect rate ${line.defectRate.toFixed(1)}% critically high`,
      suggestedAction: 'STOP PRODUCTION - Investigate quality control process immediately'
    },
    {
      id: 'quality-warning',
      name: 'Elevated Defect Rate',
      condition: (line) => line.defectRate > 1.0 && line.defectRate <= 2.0,
      severity: 'HIGH',
      type: 'QUALITY',
      description: (line) => `Defect rate ${line.defectRate.toFixed(1)}% above acceptable threshold`,
      suggestedAction: 'Review quality control process, inspect tooling and materials'
    },
    {
      id: 'maintenance-overdue',
      name: 'Maintenance Overdue',
      condition: (line) => {
        const daysSinceLastMaintenance = (Date.now() - line.lastMaintenance.getTime()) / (1000 * 60 * 60 * 24)
        return daysSinceLastMaintenance > 45 // More than 45 days
      },
      severity: 'HIGH',
      type: 'OUTPUT',
      description: (line) => {
        const days = Math.floor((Date.now() - line.lastMaintenance.getTime()) / (1000 * 60 * 60 * 24))
        return `Maintenance overdue by ${days - 30} days`
      },
      suggestedAction: 'Schedule preventive maintenance immediately to avoid equipment failure'
    }
  ]

  public detectAnomalies(line: ProductionLine): Anomaly[] {
    const anomalies: Anomaly[] = []
    const now = new Date()

    for (const rule of this.rules) {
      if (rule.condition(line)) {
        const anomaly: Anomaly = {
          id: `${rule.id}-${line.id}-${now.getTime()}`,
          lineId: line.id,
          type: rule.type,
          severity: rule.severity,
          detectedAt: now,
          value: this.getRelevantValue(line, rule.type),
          normalRange: this.getNormalRange(line, rule.type),
          description: rule.description(line),
          suggestedAction: rule.suggestedAction
        }
        anomalies.push(anomaly)
      }
    }

    return anomalies
  }

  public detectAllAnomalies(lines: ProductionLine[]): Anomaly[] {
    const allAnomalies: Anomaly[] = []
    
    for (const line of lines) {
      const lineAnomalies = this.detectAnomalies(line)
      allAnomalies.push(...lineAnomalies)
    }

    // Sort by severity and timestamp
    return allAnomalies.sort((a, b) => {
      const severityOrder = { 'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 }
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity]
      if (severityDiff !== 0) return severityDiff
      return b.detectedAt.getTime() - a.detectedAt.getTime()
    })
  }

  public calculateRiskScore(line: ProductionLine): number {
    const anomalies = this.detectAnomalies(line)
    
    if (anomalies.length === 0) return 0.1
    
    let riskScore = 0
    const severityWeights = { 'CRITICAL': 1.0, 'HIGH': 0.7, 'MEDIUM': 0.4, 'LOW': 0.2 }
    
    for (const anomaly of anomalies) {
      riskScore += severityWeights[anomaly.severity]
    }
    
    // Factor in maintenance overdue
    const daysSinceLastMaintenance = (Date.now() - line.lastMaintenance.getTime()) / (1000 * 60 * 60 * 24)
    if (daysSinceLastMaintenance > 30) {
      riskScore += (daysSinceLastMaintenance - 30) * 0.02
    }
    
    return Math.min(riskScore, 1.0) // Cap at 1.0
  }

  public getMaintenanceUrgency(riskScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (riskScore >= 0.8) return 'CRITICAL'
    if (riskScore >= 0.6) return 'HIGH'
    if (riskScore >= 0.3) return 'MEDIUM'
    return 'LOW'
  }

  public getMaintenanceRecommendation(line: ProductionLine, riskScore: number): string {
    const urgency = this.getMaintenanceUrgency(riskScore)
    const criticalAnomalies = this.detectAnomalies(line).filter(a => a.severity === 'CRITICAL')
    
    if (criticalAnomalies.length > 0) {
      return `EMERGENCY: ${criticalAnomalies[0].suggestedAction}`
    }
    
    switch (urgency) {
      case 'CRITICAL':
        return 'Emergency maintenance required within 24 hours - risk of equipment failure'
      case 'HIGH':
        return 'Priority maintenance needed within 3 days to prevent degradation'
      case 'MEDIUM':
        return 'Schedule maintenance within 1-2 weeks as preventive measure'
      case 'LOW':
        return 'Routine maintenance schedule is adequate'
      default:
        return 'Monitor conditions and follow standard maintenance schedule'
    }
  }

  private getRelevantValue(line: ProductionLine, type: string): number {
    switch (type) {
      case 'TEMPERATURE': return line.temperature
      case 'VIBRATION': return line.vibration
      case 'OUTPUT': return line.output
      case 'QUALITY': return line.defectRate
      default: return 0
    }
  }

  private getNormalRange(line: ProductionLine, type: string): { min: number; max: number } {
    switch (type) {
      case 'TEMPERATURE': return line.temperatureNormal
      case 'VIBRATION': return { min: 0, max: line.vibrationThreshold }
      case 'OUTPUT': return { min: line.targetOutput * 0.95, max: line.targetOutput }
      case 'QUALITY': return { min: 0, max: 1.0 }
      default: return { min: 0, max: 100 }
    }
  }
}