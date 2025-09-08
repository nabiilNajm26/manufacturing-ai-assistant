import { NextResponse } from 'next/server'
import { ManufacturingDataGenerator } from '@/lib/data-generator'

export async function GET() {
  try {
    const dataGenerator = ManufacturingDataGenerator.getInstance()
    const metrics = dataGenerator.getCurrentMetrics()
    
    return NextResponse.json(metrics)
  } catch (error) {
    console.error('Metrics API Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { action, lineId } = await request.json()
    
    if (action === 'complete_maintenance' && lineId) {
      const dataGenerator = ManufacturingDataGenerator.getInstance()
      dataGenerator.simulateMaintenanceComplete(lineId)
      
      const updatedMetrics = dataGenerator.getCurrentMetrics()
      return NextResponse.json({
        success: true,
        message: `Maintenance completed for ${lineId}`,
        metrics: updatedMetrics
      })
    }
    
    return NextResponse.json(
      { error: 'Invalid action or missing parameters' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Metrics POST Error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}