import { ProductionMetrics, ProductionLine, Anomaly, MaintenancePrediction } from '@/types/manufacturing'

export class ManufacturingDataGenerator {
  private static instance: ManufacturingDataGenerator
  private currentData: ProductionMetrics

  private constructor() {
    this.currentData = this.generateInitialData()
  }

  public static getInstance(): ManufacturingDataGenerator {
    if (!ManufacturingDataGenerator.instance) {
      ManufacturingDataGenerator.instance = new ManufacturingDataGenerator()
    }
    return ManufacturingDataGenerator.instance
  }

  public getCurrentMetrics(): ProductionMetrics {
    this.updateRealTimeData()
    return this.currentData
  }

  private generateInitialData(): ProductionMetrics {
    const now = new Date()
    
    const lineA: ProductionLine = {
      id: 'line-a',
      name: 'Production Line A',
      output: 1200,
      targetOutput: 1200,
      efficiency: 100,
      defectRate: 0.3,
      temperature: 75,
      temperatureNormal: { min: 70, max: 80 },
      vibration: 2.1,
      vibrationThreshold: 2.5,
      lastMaintenance: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
      status: 'OPTIMAL'
    }

    const lineB: ProductionLine = {
      id: 'line-b', 
      name: 'Production Line B',
      output: 950,
      targetOutput: 1000,
      efficiency: 95,
      defectRate: 1.2,
      temperature: 85,
      temperatureNormal: { min: 70, max: 80 },
      vibration: 2.8,
      vibrationThreshold: 2.5,
      lastMaintenance: new Date(now.getTime() - 42 * 24 * 60 * 60 * 1000), // 42 days ago
      status: 'WARNING'
    }

    const anomalies: Anomaly[] = [
      {
        id: 'anomaly-1',
        lineId: 'line-b',
        type: 'VIBRATION',
        severity: 'HIGH',
        detectedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        value: 2.8,
        normalRange: { min: 0.5, max: 2.5 },
        description: 'Vibration level exceeds threshold pada main motor',
        suggestedAction: 'Inspect bearing dan motor alignment'
      },
      {
        id: 'anomaly-2',
        lineId: 'line-b',
        type: 'TEMPERATURE',
        severity: 'MEDIUM',
        detectedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        value: 85,
        normalRange: { min: 70, max: 80 },
        description: 'Operating temperature above normal range',
        suggestedAction: 'Check cooling system dan airflow'
      }
    ]

    const predictions: MaintenancePrediction[] = [
      {
        lineId: 'line-a',
        nextMaintenance: '5 hari',
        riskScore: 0.3,
        estimatedDowntime: 4,
        recommendation: 'Scheduled preventive maintenance',
        urgency: 'LOW'
      },
      {
        lineId: 'line-b',
        nextMaintenance: 'SEGERA',
        riskScore: 0.85,
        estimatedDowntime: 8,
        recommendation: 'Emergency maintenance required within 24 hours',
        urgency: 'CRITICAL'
      }
    ]

    return {
      timestamp: now,
      lines: [lineA, lineB],
      overallEfficiency: 97.5,
      totalOutput: 2150,
      totalDefects: 18, // calculated from defect rates
      anomalies,
      predictions
    }
  }

  private updateRealTimeData(): void {
    const now = new Date()
    
    // Simulate slight variations in real-time data
    this.currentData.lines.forEach(line => {
      if (line.id === 'line-b') {
        // Line B getting worse over time
        line.vibration = Math.min(3.0, line.vibration + (Math.random() * 0.05))
        line.temperature = Math.min(90, line.temperature + (Math.random() * 0.5))
        line.output = Math.max(900, line.output - (Math.random() * 2))
        line.defectRate = Math.min(2.0, line.defectRate + (Math.random() * 0.05))
        
        if (line.vibration > 2.9) {
          line.status = 'CRITICAL'
        } else if (line.vibration > 2.5) {
          line.status = 'WARNING'
        }
      } else {
        // Line A stable with minor variations
        line.vibration = 2.0 + (Math.random() * 0.2)
        line.temperature = 73 + (Math.random() * 4)
        line.output = 1190 + (Math.random() * 20)
        line.defectRate = 0.2 + (Math.random() * 0.2)
      }
      
      line.efficiency = Math.round((line.output / line.targetOutput) * 100)
    })

    // Update overall metrics
    this.currentData.totalOutput = this.currentData.lines.reduce((sum, line) => sum + line.output, 0)
    this.currentData.overallEfficiency = Math.round(
      this.currentData.lines.reduce((sum, line) => sum + line.efficiency, 0) / this.currentData.lines.length
    )
    this.currentData.timestamp = now

    // Update predictions based on current state
    const lineBPrediction = this.currentData.predictions.find(p => p.lineId === 'line-b')
    if (lineBPrediction) {
      const lineBData = this.currentData.lines.find(l => l.id === 'line-b')
      if (lineBData && lineBData.vibration > 2.9) {
        lineBPrediction.riskScore = 0.95
        lineBPrediction.nextMaintenance = 'IMMEDIATELY'
        lineBPrediction.urgency = 'CRITICAL'
        lineBPrediction.recommendation = 'STOP PRODUCTION - Critical vibration detected'
      }
    }
  }

  public simulateMaintenanceComplete(lineId: string): void {
    const line = this.currentData.lines.find(l => l.id === lineId)
    const prediction = this.currentData.predictions.find(p => p.lineId === lineId)
    
    if (line && lineId === 'line-b') {
      // Reset Line B to optimal state
      line.vibration = 1.8
      line.temperature = 72
      line.output = 1000
      line.defectRate = 0.4
      line.efficiency = 100
      line.status = 'OPTIMAL'
      line.lastMaintenance = new Date()
      
      // Remove anomalies for this line
      this.currentData.anomalies = this.currentData.anomalies.filter(a => a.lineId !== lineId)
      
      if (prediction) {
        prediction.riskScore = 0.2
        prediction.nextMaintenance = '30 hari'
        prediction.urgency = 'LOW'
        prediction.recommendation = 'Maintenance completed successfully'
      }
    }
  }
}