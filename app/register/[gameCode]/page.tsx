'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'

export default function RegisterPage() {
  const params = useParams()
  const router = useRouter()
  const gameCode = params.gameCode as string
  const [playerName, setPlayerName] = useState('')
  const [playerId, setPlayerId] = useState('')
  const [registered, setRegistered] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Generate unique player ID
    setPlayerId(uuidv4())
  }, [])

  const handleRegister = async () => {
    if (!playerName.trim()) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'registerPlayer',
          gameCode,
          playerId,
          playerName: playerName.trim()
        })
      })

      const data = await response.json()
      if (data.success) {
        setRegistered(true)
        // Store player info in localStorage for the game
        localStorage.setItem('playerId', playerId)
        localStorage.setItem('playerName', playerName.trim())
        localStorage.setItem('gameCode', gameCode)
        
        // Redirect to player game interface after 2 seconds
        setTimeout(() => {
          router.push(`/play/${gameCode}`)
        }, 2000)
      } else {
        alert('Failed to register. Please try again.')
      }
    } catch (error) {
      console.error('Registration error:', error)
      alert('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <h1 className="text-3xl font-bold text-white mb-2">Join Ann's Birthday Party!</h1>
          <p className="text-white/80 mb-2">Game Code: <span className="font-bold text-yellow-300">{gameCode}</span></p>
          <p className="text-white/60">Scanned via QR Code! 📱</p>
        </div>

        {!registered ? (
          <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl p-8">
            <div className="space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">Your Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl 
                           text-white placeholder-white/70 focus:border-white focus:outline-none"
                  maxLength={20}
                  disabled={loading}
                />
              </div>

              <div className="bg-white/10 p-4 rounded-xl">
                <p className="text-white/80 text-sm mb-2">Your Player ID:</p>
                <p className="text-yellow-300 font-mono text-sm">{playerId.slice(-8)}</p>
                <p className="text-white/60 text-xs mt-1">This unique ID will track your score!</p>
              </div>

              <button
                onClick={handleRegister}
                disabled={!playerName.trim() || loading}
                className="w-full bg-green-500 text-white py-4 rounded-xl font-bold text-lg
                         hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-300"
              >
                {loading ? '🔄 Registering...' : '🎊 Join Birthday Game! 🎊'}
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                🎂 Get ready for Ann's 30th birthday trivia!
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl p-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-white mb-4">Welcome {playerName}!</h2>
            <p className="text-white/80 mb-4">You're registered for Ann's birthday trivia!</p>
            <p className="text-yellow-300 font-semibold mb-6">Player ID: {playerId.slice(-8)}</p>
            
            <div className="bg-green-500/20 border border-green-400 rounded-xl p-4 mb-6">
              <p className="text-white font-semibold">🎉 Registration Successful! 🎉</p>
              <p className="text-white/80 text-sm mt-2">Taking you to the game...</p>
            </div>

            <div className="animate-spin text-4xl mb-4">🎂</div>
            <p className="text-white/60">Redirecting to game interface...</p>
          </div>
        )}

        <div className="text-center mt-6">
          <button
            onClick={() => window.location.href = '/'}
            className="text-white/70 hover:text-white transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
