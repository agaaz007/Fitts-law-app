"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"

interface FittsData {
  distance: number
  size: number
  direction: string
  time: number
  distanceTraveled: number
  errors: number
}

export default function FittsLawApp() {
  const [data, setData] = useState<FittsData[]>([])
  const [currentTarget, setCurrentTarget] = useState<{
    x: number
    y: number
    size: number
    startTime: number
    startX: number
    startY: number
    errors: number
  } | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isActive, setIsActive] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const generateTarget = useCallback(() => {
    if (!containerRef.current) return

    const container = containerRef.current.getBoundingClientRect()
    const sizes = [20, 30, 40, 50, 60]
    const size = sizes[Math.floor(Math.random() * sizes.length)]

    const x = Math.random() * (container.width - size) + size / 2
    const y = Math.random() * (container.height - size) + size / 2

    const distance = Math.sqrt(Math.pow(x - mousePos.x, 2) + Math.pow(y - mousePos.y, 2))

    const direction = x > mousePos.x ? "L->R" : "R->L"

    setCurrentTarget({
      x,
      y,
      size,
      startTime: Date.now(),
      startX: mousePos.x,
      startY: mousePos.y,
      errors: 0,
    })
  }, [mousePos])

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  const handleTargetClick = () => {
    if (!currentTarget) return

    const endTime = Date.now()
    const time = endTime - currentTarget.startTime
    const distance = Math.sqrt(
      Math.pow(currentTarget.x - currentTarget.startX, 2) + Math.pow(currentTarget.y - currentTarget.startY, 2),
    )
    const distanceTraveled = Math.sqrt(
      Math.pow(currentTarget.x - mousePos.x, 2) + Math.pow(currentTarget.y - mousePos.y, 2),
    )
    const direction = currentTarget.x > currentTarget.startX ? "L->R" : "R->L"

    const newData: FittsData = {
      distance: Math.round(distance),
      size: currentTarget.size,
      direction,
      time,
      distanceTraveled: Math.round(distanceTraveled),
      errors: currentTarget.errors,
    }

    setData((prev) => [...prev, newData])
    setCurrentTarget(null)
  }

  const handleMissClick = () => {
    if (currentTarget) {
      setCurrentTarget((prev) => (prev ? { ...prev, errors: prev.errors + 1 } : null))
    }
  }

  const startExperiment = () => {
    setIsActive(true)
    setData([])
    generateTarget()
  }

  const stopExperiment = () => {
    setIsActive(false)
    setCurrentTarget(null)
  }

  const downloadData = () => {
    const csv = [
      "Distance,Size,Direction,Time,Distance Traveled,Errors",
      ...data.map((d) => `${d.distance},${d.size},${d.direction},${d.time},${d.distanceTraveled},${d.errors}`),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "fitts-law-data.csv"
    a.click()
  }

  return (
    <div className="min-h-screen bg-white p-8" style={{ fontFamily: "Courier New, monospace" }}>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Fitts' Law Experiment</h1>

        <div className="mb-6 text-center space-x-4">
          <button
            onClick={startExperiment}
            disabled={isActive}
            className="px-6 py-2 bg-black text-white border-2 border-black hover:bg-white hover:text-black transition-colors disabled:opacity-50"
          >
            Start Experiment
          </button>
          <button
            onClick={stopExperiment}
            disabled={!isActive}
            className="px-6 py-2 bg-white text-black border-2 border-black hover:bg-black hover:text-white transition-colors disabled:opacity-50"
          >
            Stop Experiment
          </button>
          {data.length > 0 && (
            <button
              onClick={downloadData}
              className="px-6 py-2 bg-gray-800 text-white border-2 border-gray-800 hover:bg-white hover:text-gray-800 transition-colors"
            >
              Download CSV
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Experiment Area */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-black">Experiment Area</h2>
            <div
              ref={containerRef}
              className="relative w-full h-96 bg-gray-100 border-2 border-black cursor-crosshair"
              onMouseMove={handleMouseMove}
              onClick={handleMissClick}
            >
              {currentTarget && (
                <div
                  className="absolute bg-red-500 border-2 border-black cursor-pointer hover:bg-red-600 transition-colors"
                  style={{
                    left: currentTarget.x - currentTarget.size / 2,
                    top: currentTarget.y - currentTarget.size / 2,
                    width: currentTarget.size,
                    height: currentTarget.size,
                  }}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleTargetClick()
                    if (isActive) {
                      setTimeout(generateTarget, 500)
                    }
                  }}
                />
              )}

              {/* Mouse cursor indicator */}
              <div
                className="absolute w-2 h-2 bg-blue-500 rounded-full pointer-events-none"
                style={{
                  left: mousePos.x - 4,
                  top: mousePos.y - 4,
                }}
              />
            </div>

            <div className="text-sm text-gray-600">
              <p>• Click the red squares as quickly and accurately as possible</p>
              <p>• Blue dot shows your cursor position</p>
              <p>• Trials collected: {data.length}</p>
              {currentTarget && <p>• Errors this trial: {currentTarget.errors}</p>}
            </div>
          </div>

          {/* Data Table */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-black">Collected Data</h2>
            <div className="h-96 overflow-auto border-2 border-black bg-white">
              <table className="w-full text-xs">
                <thead className="bg-gray-200 sticky top-0">
                  <tr>
                    <th className="border border-black p-1 text-left">Distance</th>
                    <th className="border border-black p-1 text-left">Size</th>
                    <th className="border border-black p-1 text-left">Direction</th>
                    <th className="border border-black p-1 text-left">Time</th>
                    <th className="border border-black p-1 text-left">Distance Traveled</th>
                    <th className="border border-black p-1 text-left">Errors</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-black p-1">{row.distance}</td>
                      <td className="border border-black p-1">{row.size}</td>
                      <td className="border border-black p-1">{row.direction}</td>
                      <td className="border border-black p-1">{row.time}</td>
                      <td className="border border-black p-1">{row.distanceTraveled}</td>
                      <td className="border border-black p-1">{row.errors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
