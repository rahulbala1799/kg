'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'

export default function PlayerPage() {
  const params = useParams()
  const gameCode = params.gameCode as string
  const [playerName, setPlayerName] = useState('')
  const [joined, setJoined] = useState(false)

  const handleJoinGame = () => {
    if (!playerName.trim()) return
    setJoined(true)
  }

  const goHome = () => {
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 to-purple-600 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <button onClick={goHome} className="text-white/70 hover:text-white mb-4">← Back to Home</button>
          <h1 className="text-3xl font-bold text-white mb-2">🎉 Join Ann's Birthday Party! 🎉</h1>
          <p className="text-white/80">Party Code: <span className="font-bold text-yellow-300">{gameCode}</span> 🎂</p>
        </div>

        {!joined ? (
          <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl p-8">
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl 
                         text-white placeholder-white/70 focus:border-white focus:outline-none"
                maxLength={20}
              />
              <button
                onClick={handleJoinGame}
                disabled={!playerName.trim()}
                className="w-full bg-green-500 text-white py-3 rounded-xl font-bold
                         hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-300"
              >
                🎊 Join Birthday Party! 🎊
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-white mb-2">Welcome {playerName}!</h2>
              <p className="text-white/80 mb-4">You've joined Ann's 30th birthday party!</p>
              <p className="text-white">Waiting for the game to start...</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">🎂 Get Ready!</h3>
              <p className="text-white/80">The birthday trivia is about to begin. Get ready to celebrate Ann's special day with some fun questions!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}