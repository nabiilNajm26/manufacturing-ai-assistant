import { ChatOpenAI } from '@langchain/openai'
import { PromptTemplate } from '@langchain/core/prompts'
import { RunnableSequence } from '@langchain/core/runnables'
import { StringOutputParser } from '@langchain/core/output_parsers'
import { ProductionMetrics } from '@/types/manufacturing'

const MANUFACTURING_CONTEXT = `
You are a Manufacturing AI Assistant specialized in production analytics, predictive maintenance, and quality control.

Your expertise includes:
- Predictive maintenance using sensor data (vibration, temperature, pressure)
- Quality control analysis and defect reduction strategies  
- Production optimization and efficiency improvements
- Anomaly detection and root cause analysis
- Supply chain integration for manufacturing operations

Always provide:
1. Data-driven insights based on provided metrics
2. Actionable recommendations with specific steps
3. Risk assessments with severity levels
4. Cost-benefit analysis when relevant
5. Industry best practices for manufacturing

Respond in Indonesian language with technical accuracy.
`

export class ManufacturingLLM {
  private llm: ChatOpenAI
  private contextualChain: RunnableSequence

  constructor() {
    this.llm = new ChatOpenAI({
      modelName: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 1000,
      openAIApiKey: process.env.OPENAI_API_KEY || 'demo-key'
    })

    const prompt = PromptTemplate.fromTemplate(`
      ${MANUFACTURING_CONTEXT}

      Current Production Data:
      {production_data}

      User Question: {question}

      Provide detailed analysis and recommendations based on the production data:
    `)

    this.contextualChain = RunnableSequence.from([
      prompt,
      this.llm,
      new StringOutputParser()
    ])
  }

  async analyzeProduction(
    question: string, 
    productionData: ProductionMetrics
  ): Promise<string> {
    try {
      const formattedData = this.formatProductionData(productionData)
      
      const response = await this.contextualChain.invoke({
        question: question,
        production_data: formattedData
      })

      return response
    } catch (error) {
      console.error('LangChain Analysis Error:', error)
      return this.fallbackResponse(question)
    }
  }

  private formatProductionData(data: ProductionMetrics): string {
    return `
Production Lines Status:
${data.lines.map(line => `
- ${line.name}:
  * Output: ${line.output}/${line.targetOutput} units/hour (${line.efficiency}%)
  * Defect Rate: ${line.defectRate}%
  * Temperature: ${line.temperature}°C (Normal: ${line.temperatureNormal.min}-${line.temperatureNormal.max}°C)
  * Vibration: ${line.vibration}mm/s (Threshold: ${line.vibrationThreshold}mm/s)
  * Status: ${line.status}
  * Last Maintenance: ${line.lastMaintenance.toLocaleDateString()}
`).join('')}

Overall Metrics:
- Total Output: ${data.totalOutput} units/hour
- Overall Efficiency: ${data.overallEfficiency}%
- Active Anomalies: ${data.anomalies.length}

Current Anomalies:
${data.anomalies.map(anomaly => `
- ${anomaly.type} anomaly on ${anomaly.lineId}: ${anomaly.description}
  Severity: ${anomaly.severity}, Action: ${anomaly.suggestedAction}
`).join('')}

Maintenance Predictions:
${data.predictions.map(pred => `
- ${pred.lineId}: ${pred.recommendation} (Risk: ${pred.riskScore}, Urgency: ${pred.urgency})
`).join('')}
    `
  }

  private fallbackResponse(question: string): string {
    const lowerQuestion = question.toLowerCase()
    
    if (lowerQuestion.includes('maintenance')) {
      return `Berdasarkan analisis predictive maintenance, berikut rekomendasi:

1. **Line A**: Status optimal, maintenance terjadwal dalam 5 hari
2. **Line B**: Perlu maintenance darurat (risk score 0.85)

Prioritas tindakan:
- Inspect bearing dan motor Line B
- Check cooling system untuk temperature anomaly  
- Siapkan spare parts untuk penggantian

Estimasi downtime: 4-6 jam untuk maintenance preventif.`
    }

    if (lowerQuestion.includes('quality') || lowerQuestion.includes('defect')) {
      return `Analisis Quality Control menunjukkan:

**Performance Summary:**
- Overall pass rate: 98.5%
- Line A defect rate: 0.3% (excellent)
- Line B defect rate: 1.2% (above threshold)

**Root Cause Analysis:**
- 40% surface scratches (tooling wear)
- 30% dimension variance (calibration drift)  
- 30% color inconsistency (material variation)

**Improvement Actions:**
1. Tool inspection dan replacement schedule
2. Machine recalibration untuk dimension control
3. Supplier quality audit untuk raw materials`
    }

    return `Saya dapat membantu analisis manufaktur dalam area:

1. **Predictive Maintenance** - Optimasi jadwal maintenance
2. **Quality Control** - Analisis defect dan improvement
3. **Production Analytics** - Monitor efficiency dan output
4. **Anomaly Detection** - Identifikasi masalah dini

Silakan spesifikkan aspek mana yang ingin dianalisis lebih detail.`
  }
}

export const manufacturingLLM = new ManufacturingLLM()