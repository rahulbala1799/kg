import { NextRequest, NextResponse } from 'next/server'

// In-memory storage for the demo (in production, use a database)
const games = new Map()
const players = new Map()
const judges = new Map()

const demoQuestions = [
  { id: 1, question: "What's the judge's favorite birthday cake flavor?" },
  { id: 2, question: "What gift would the judge want most for their birthday?" },
  { id: 3, question: "What's the judge's dream birthday party location?" }
]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, gameCode, playerId, playerName, answer, judgeName, rankings } = body

    switch (action) {
      case 'registerPlayer':
        return handleRegisterPlayer(gameCode, playerId, playerName)
      
      case 'registerJudge':
        return handleRegisterJudge(gameCode, judgeName)
      
      case 'getGameState':
        return handleGetGameState(gameCode, playerId)
      
      case 'getJudgeGameState':
        return handleGetJudgeGameState(gameCode)
      
      case 'submitAnswer':
        return handleSubmitAnswer(gameCode, playerId, answer)
      
      case 'submitRankings':
        return handleSubmitRankings(gameCode, rankings)
      
      case 'startGame':
        return handleStartGame(gameCode)
      
      default:
        return NextResponse.json({ success: false, message: 'Unknown action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Game API error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}

function handleRegisterPlayer(gameCode: string, playerId: string, playerName: string) {
  // Initialize game if it doesn't exist
  if (!games.has(gameCode)) {
    games.set(gameCode, {
      code: gameCode,
      phase: 'waiting',
      currentQuestionIndex: 0,
      questions: demoQuestions,
      timeRemaining: 30,
      answers: [],
      createdAt: Date.now()
    })
  }

  // Register player
  const playerKey = `${gameCode}-${playerId}`
  players.set(playerKey, {
    id: playerId,
    name: playerName,
    gameCode,
    score: 0,
    hasAnswered: false,
    answer: null,
    registeredAt: Date.now()
  })

  return NextResponse.json({
    success: true,
    message: 'Player registered successfully',
    playerId
  })
}

function handleRegisterJudge(gameCode: string, judgeName: string) {
  judges.set(gameCode, {
    name: judgeName,
    gameCode,
    registeredAt: Date.now()
  })

  return NextResponse.json({
    success: true,
    message: 'Judge registered successfully'
  })
}

function handleGetGameState(gameCode: string, playerId?: string) {
  const game = games.get(gameCode)
  
  if (!game) {
    // Return default state for new games
    return NextResponse.json({
      success: true,
      gameState: {
        phase: 'waiting',
        currentQuestionIndex: 0,
        totalQuestions: demoQuestions.length,
        timeRemaining: 30
      },
      players: [],
      playerScore: 0
    })
  }

  // Get all players for this game
  const gamePlayers: any[] = []
  players.forEach((player, key) => {
    if (key.startsWith(`${gameCode}-`)) {
      gamePlayers.push({
        id: player.id,
        name: player.name,
        score: player.score,
        hasAnswered: player.hasAnswered,
        answer: player.answer
      })
    }
  })

  const playerScore = playerId ? (players.get(`${gameCode}-${playerId}`)?.score || 0) : 0

  return NextResponse.json({
    success: true,
    gameState: {
      phase: game.phase,
      currentQuestion: game.phase === 'question' || game.phase === 'answering' 
        ? game.questions[game.currentQuestionIndex]
        : undefined,
      questionIndex: game.currentQuestionIndex,
      totalQuestions: game.questions.length,
      timeRemaining: game.timeRemaining,
      answers: game.answers || []
    },
    players: gamePlayers,
    playerScore
  })
}

function handleGetJudgeGameState(gameCode: string) {
  const game = games.get(gameCode)
  
  if (!game) {
    return NextResponse.json({ success: false, message: 'Game not found' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    gameState: {
      phase: game.phase,
      currentQuestionIndex: game.currentQuestionIndex,
      totalQuestions: game.questions.length,
      answers: game.answers || []
    }
  })
}

function handleSubmitAnswer(gameCode: string, playerId: string, answer: string) {
  const game = games.get(gameCode)
  const playerKey = `${gameCode}-${playerId}`
  const player = players.get(playerKey)

  if (!game || !player) {
    return NextResponse.json({ success: false, message: 'Game or player not found' }, { status: 404 })
  }

  // Update player answer
  player.hasAnswered = true
  player.answer = answer
  players.set(playerKey, player)

  // Check if all players have answered or time is up
  const allPlayers: any[] = []
  players.forEach((p, key) => {
    if (key.startsWith(`${gameCode}-`)) {
      allPlayers.push(p)
    }
  })

  const allAnswered = allPlayers.every(p => p.hasAnswered)
  
  if (allAnswered) {
    // Move to ranking phase and collect all answers
    game.phase = 'ranking'
    game.answers = allPlayers.map(p => ({
      id: p.id,
      answer: p.answer,
      rank: undefined
    }))
    games.set(gameCode, game)
  }

  return NextResponse.json({
    success: true,
    message: 'Answer submitted successfully'
  })
}

function handleSubmitRankings(gameCode: string, rankings: { [key: string]: number }) {
  const game = games.get(gameCode)
  
  if (!game) {
    return NextResponse.json({ success: false, message: 'Game not found' }, { status: 404 })
  }

  // Update player scores based on rankings
  Object.entries(rankings).forEach(([playerId, rank]) => {
    const playerKey = `${gameCode}-${playerId}`
    const player = players.get(playerKey)
    
    if (player) {
      let points = 0
      if (rank === 1) points = 100
      else if (rank === 2) points = 50
      else if (rank === 3) points = 25
      
      player.score += points
      players.set(playerKey, player)
    }
  })

  // Update answers with ranks for display
  if (game.answers) {
    game.answers = game.answers.map((answer: any) => ({
      ...answer,
      rank: rankings[answer.id]
    }))
  }

  // Move to results phase
  game.phase = 'results'
  games.set(gameCode, game)

  // Auto-advance to next question after 5 seconds
  setTimeout(() => {
    const currentGame = games.get(gameCode)
    if (currentGame && currentGame.phase === 'results') {
      if (currentGame.currentQuestionIndex < currentGame.questions.length - 1) {
        // Next question
        currentGame.currentQuestionIndex++
        currentGame.phase = 'question'
        currentGame.timeRemaining = 30
        currentGame.answers = []
        
        // Reset player answers
        players.forEach((player, key) => {
          if (key.startsWith(`${gameCode}-`)) {
            player.hasAnswered = false
            player.answer = null
            players.set(key, player)
          }
        })

        // Start answering phase after 5 seconds
        setTimeout(() => {
          const game = games.get(gameCode)
          if (game && game.phase === 'question') {
            game.phase = 'answering'
            games.set(gameCode, game)
          }
        }, 5000)
      } else {
        // Game finished
        currentGame.phase = 'final'
      }
      games.set(gameCode, currentGame)
    }
  }, 5000)

  return NextResponse.json({
    success: true,
    message: 'Rankings submitted successfully'
  })
}

function handleStartGame(gameCode: string) {
  const game = games.get(gameCode)
  
  if (!game) {
    return NextResponse.json({ success: false, message: 'Game not found' }, { status: 404 })
  }

  game.phase = 'question'
  game.currentQuestionIndex = 0
  game.timeRemaining = 30

  games.set(gameCode, game)

  // Start answering phase after 5 seconds
  setTimeout(() => {
    const currentGame = games.get(gameCode)
    if (currentGame && currentGame.phase === 'question') {
      currentGame.phase = 'answering'
      games.set(gameCode, currentGame)
    }
  }, 5000)

  // Start timer countdown
  const timer = setInterval(() => {
    const currentGame = games.get(gameCode)
    if (currentGame && currentGame.phase === 'answering' && currentGame.timeRemaining > 0) {
      currentGame.timeRemaining--
      games.set(gameCode, currentGame)
    } else if (currentGame && currentGame.timeRemaining <= 0) {
      // Time's up - move to ranking phase
      clearInterval(timer)
      currentGame.phase = 'ranking'
      
      // Collect all answers
      const allPlayers: any[] = []
      players.forEach((p, key) => {
        if (key.startsWith(`${gameCode}-`)) {
          allPlayers.push(p)
        }
      })

      currentGame.answers = allPlayers
        .filter(p => p.answer)
        .map(p => ({
          id: p.id,
          answer: p.answer,
          rank: undefined
        }))
      
      games.set(gameCode, currentGame)
    }
  }, 1000)

  return NextResponse.json({
    success: true,
    message: 'Game started successfully'
  })
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: "Ann's Birthday Trivia Game API is ready! 🎂",
    endpoints: [
      'registerPlayer',
      'getPlayers', 
      'getGameState',
      'submitAnswer',
      'startGame',
      'nextQuestion'
    ]
  })
}
