'use client'

import { useEffect, useState } from 'react'
import { ProductionMetrics } from '@/types/manufacturing'

interface ProductionDashboardProps {
  className?: string
}

export default function ProductionDashboard({ className = '' }: ProductionDashboardProps) {
  const [metrics, setMetrics] = useState<ProductionMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/metrics')
        const data = await response.json()
        setMetrics(data)
      } catch (error) {
        console.error('Failed to fetch metrics:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
    const interval = setInterval(fetchMetrics, 10000) // Update every 10 seconds

    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <p className="text-red-600">Failed to load production metrics</p>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPTIMAL': return 'text-green-600 bg-green-100'
      case 'WARNING': return 'text-yellow-600 bg-yellow-100'
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'OFFLINE': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'text-blue-600 bg-blue-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Overall Metrics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Production Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{Math.round(metrics.totalOutput)}</div>
            <div className="text-sm text-gray-600">Units/Hour</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{metrics.overallEfficiency}%</div>
            <div className="text-sm text-gray-600">Overall Efficiency</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{metrics.anomalies.length}</div>
            <div className="text-sm text-gray-600">Active Anomalies</div>
          </div>
        </div>
      </div>

      {/* Production Lines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {metrics.lines.map((line) => (
          <div key={line.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">{line.name}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(line.status)}`}>
                {line.status}
              </span>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Output:</span>
                <span className="font-medium">
                  {Math.round(line.output)}/{line.targetOutput} units/hr
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Efficiency:</span>
                <span className={`font-medium ${line.efficiency >= 95 ? 'text-green-600' : line.efficiency >= 85 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {line.efficiency}%
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Defect Rate:</span>
                <span className={`font-medium ${line.defectRate <= 0.5 ? 'text-green-600' : line.defectRate <= 1.0 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {line.defectRate.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Temperature:</span>
                <span className={`font-medium ${
                  line.temperature >= line.temperatureNormal.min && line.temperature <= line.temperatureNormal.max
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>
                  {Math.round(line.temperature)}°C
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Vibration:</span>
                <span className={`font-medium ${line.vibration <= line.vibrationThreshold ? 'text-green-600' : 'text-red-600'}`}>
                  {line.vibration.toFixed(1)}mm/s
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Anomalies */}
      {metrics.anomalies.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Active Anomalies</h3>
          <div className="space-y-3">
            {metrics.anomalies.map((anomaly) => (
              <div key={anomaly.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-800">
                    {anomaly.lineId.toUpperCase()} - {anomaly.type}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                    {anomaly.severity}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-1">{anomaly.description}</p>
                <p className="text-sm text-blue-600">Action: {anomaly.suggestedAction}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Maintenance Predictions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Maintenance Predictions</h3>
        <div className="space-y-3">
          {metrics.predictions.map((prediction) => (
            <div key={prediction.lineId} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800">
                  {prediction.lineId.toUpperCase()}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  prediction.urgency === 'CRITICAL' ? 'text-red-600 bg-red-100' :
                  prediction.urgency === 'HIGH' ? 'text-orange-600 bg-orange-100' :
                  prediction.urgency === 'MEDIUM' ? 'text-yellow-600 bg-yellow-100' :
                  'text-green-600 bg-green-100'
                }`}>
                  {prediction.urgency}
                </span>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p><span className="font-medium">Next Maintenance:</span> {prediction.nextMaintenance}</p>
                <p><span className="font-medium">Risk Score:</span> {(prediction.riskScore * 100).toFixed(0)}%</p>
                <p><span className="font-medium">Recommendation:</span> {prediction.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}