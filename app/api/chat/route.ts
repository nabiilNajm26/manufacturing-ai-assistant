import { NextRequest, NextResponse } from 'next/server'

const MANUFACTURING_DATA = {
  production_lines: {
    line_a: {
      output: '1200 units/hour',
      defect_rate: '0.3%',
      last_maintenance: '2 minggu lalu',
      temperature: '75°C (normal: 70-80°C)',
      vibration: '2.1mm/s (warning threshold: 2.5mm/s)',
      status: 'OPTIMAL'
    },
    line_b: {
      output: '950 units/hour (di bawah target 1000)',
      defect_rate: '1.2% (di atas threshold 1%)',
      last_maintenance: '6 minggu lalu',
      temperature: '85°C (warning: di atas normal)',
      vibration: '2.8mm/s (CRITICAL: di atas threshold)',
      status: 'PERLU MAINTENANCE'
    }
  },
  quality_metrics: {
    pass_rate: '98.5%',
    common_defects: {
      surface_scratches: '40%',
      dimension_variance: '30%',
      color_inconsistency: '30%'
    }
  },
  predictive_maintenance: {
    line_a: {
      next_maintenance: '5 hari',
      risk_score: 0.3,
      recommendation: 'Jadwal maintenance rutin'
    },
    line_b: {
      next_maintenance: 'SEGERA',
      risk_score: 0.85,
      recommendation: 'Maintenance darurat dalam 24 jam'
    }
  }
}

function generateResponse(message: string): string {
  const lowerMessage = message.toLowerCase()
  
  if (lowerMessage.includes('maintenance') || lowerMessage.includes('perawatan')) {
    return `Berdasarkan analisis predictive maintenance:

Line A:
- Status: OPTIMAL
- Risk Score: 0.3 (Rendah)
- Next Maintenance: 5 hari
- Rekomendasi: Lanjutkan monitoring rutin

Line B:
- Status: CRITICAL ⚠️
- Risk Score: 0.85 (Tinggi)
- Next Maintenance: SEGERA
- Rekomendasi: Maintenance darurat dalam 24 jam
- Issue: Vibration level 2.8mm/s (di atas threshold), Temperature 85°C (abnormal)

Action Plan:
1. Stop Line B untuk inspeksi mendalam
2. Check bearing dan motor untuk vibration issue
3. Verifikasi cooling system untuk temperature anomaly
4. Siapkan spare parts untuk penggantian`
  }
  
  if (lowerMessage.includes('quality') || lowerMessage.includes('kualitas') || lowerMessage.includes('defect')) {
    return `Analisis Quality Control:

Overall Metrics:
- Pass Rate: 98.5%
- Line A Defect Rate: 0.3% (Excellent)
- Line B Defect Rate: 1.2% (Di atas threshold 1%)

Common Defects Distribution:
- Surface Scratches: 40%
- Dimension Variance: 30%
- Color Inconsistency: 30%

Rekomendasi:
1. Focus perbaikan pada Line B (defect rate tinggi)
2. Implementasi visual inspection untuk surface scratches
3. Kalibrasi ulang mesin untuk dimension variance
4. Review raw material quality untuk color consistency`
  }
  
  if (lowerMessage.includes('production') || lowerMessage.includes('produksi') || lowerMessage.includes('output')) {
    return `Production Analytics Summary:

Line A Performance:
- Output: 1200 units/hour ✅
- Efficiency: 100%
- Status: Running Optimal

Line B Performance:
- Output: 950 units/hour ⚠️
- Efficiency: 95% (Target: 1000 units/hour)
- Status: Below Target

Total Production:
- Combined Output: 2150 units/hour
- Overall Efficiency: 97.7%

Bottleneck Analysis:
- Line B memerlukan maintenance untuk restore full capacity
- Potential loss: 50 units/hour
- Monthly impact: ~36,000 units

Optimization Suggestion:
1. Prioritize Line B maintenance
2. Temporary shift load ke Line A jika memungkinkan
3. Schedule preventive maintenance untuk avoid downtime`
  }
  
  if (lowerMessage.includes('anomali') || lowerMessage.includes('anomaly')) {
    return `Anomaly Detection Report:

Detected Anomalies:
1. Line B - Vibration Anomaly (CRITICAL)
   - Current: 2.8mm/s
   - Normal: < 2.5mm/s
   - Trend: Increasing sejak 3 hari lalu

2. Line B - Temperature Anomaly (WARNING)
   - Current: 85°C
   - Normal: 70-80°C
   - Possible Cause: Cooling system issue atau bearing friction

3. Line B - Output Degradation
   - Expected: 1000 units/hour
   - Actual: 950 units/hour
   - Correlation: Related to vibration issue

Root Cause Analysis:
- Primary suspect: Bearing wear pada main motor
- Secondary: Possible misalignment
- Estimated time to failure: 24-48 hours if not addressed`
  }
  
  return `Saya dapat membantu analisis berbagai aspek produksi:

1. Predictive Maintenance - Prediksi jadwal maintenance optimal
2. Quality Control - Analisis defect rate dan improvement suggestions
3. Production Analytics - Monitor output dan efficiency
4. Anomaly Detection - Identifikasi masalah sebelum failure

Data Real-time tersedia untuk:
- Line A: Status OPTIMAL
- Line B: Status WARNING (perlu attention)

Silakan tanyakan aspek spesifik yang ingin Anda analisis.`
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }
    
    const response = generateResponse(message)
    
    return NextResponse.json({ response })
  } catch (error) {
    console.error('Chat API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}