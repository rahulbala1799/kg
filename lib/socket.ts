// Simplified socket service for Vercel deployment
// Uses polling instead of WebSockets for better compatibility

class SocketService {
  private gameCode: string | null = null
  private role: 'judge' | 'player' | null = null
  private pollingInterval: NodeJS.Timeout | null = null
  private isConnected = false

  connect(gameCode: string, role: 'judge' | 'player') {
    this.gameCode = gameCode
    this.role = role
    this.isConnected = true
    
    // Start polling for updates
    this.startPolling()
    
    return { connected: true }
  }

  disconnect() {
    this.isConnected = false
    this.gameCode = null
    this.role = null
    
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval)
      this.pollingInterval = null
    }
  }

  private startPolling() {
    // Poll every 2 seconds for updates
    this.pollingInterval = setInterval(() => {
      if (this.isConnected && this.gameCode) {
        this.checkForUpdates()
      }
    }, 2000)
  }

  private async checkForUpdates() {
    try {
      if (!this.gameCode) return
      
      const response = await fetch('/api/socket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'get-game-state',
          gameCode: this.gameCode,
        }),
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && this.gameStateCallback) {
          // Transform database response to game state format
          const gameState = {
            id: data.game.id,
            code: data.game.game_code,
            status: data.game.status,
            judge: {
              id: data.game.judge_id,
              name: data.game.judge_name,
            },
            players: data.players.map((p: any) => ({
              id: p.player_id,
              name: p.player_name,
              score: p.score,
              isConnected: p.is_connected,
              currentAnswer: p.current_answer,
              hasAnswered: p.has_answered,
            })),
            currentQuestion: data.currentQuestion ? {
              id: data.currentQuestion.id.toString(),
              question: data.currentQuestion.question,
              options: data.currentQuestion.options,
              correctAnswer: data.currentQuestion.correct_answer,
              category: data.currentQuestion.category,
              difficulty: data.currentQuestion.difficulty,
              timeLimit: 30,
            } : undefined,
            questionIndex: data.game.question_index,
            totalQuestions: data.game.total_questions,
            timeRemaining: data.game.time_remaining,
          }
          this.gameStateCallback(gameState)
        }
      }
    } catch (error) {
      console.error('Polling error:', error)
    }
  }

  // Judge events
  async startGame() {
    return this.sendAction('start-game', { gameCode: this.gameCode })
  }

  async nextQuestion() {
    return this.sendAction('next-question', { gameCode: this.gameCode })
  }

  async endGame() {
    return this.sendAction('end-game', { gameCode: this.gameCode })
  }

  // Player events
  async submitAnswer(answer: string) {
    return this.sendAction('submit-answer', { 
      gameCode: this.gameCode, 
      answer 
    })
  }

  async joinGame(playerName: string) {
    return this.sendAction('join-game', { 
      gameCode: this.gameCode, 
      playerName 
    })
  }

  private async sendAction(action: string, data: any) {
    try {
      const response = await fetch('/api/socket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action,
          ...data,
        }),
      })

      if (response.ok) {
        return await response.json()
      } else {
        throw new Error('Request failed')
      }
    } catch (error) {
      console.error('Socket action error:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // Event listeners (simplified for polling approach)
  onGameStateUpdate(callback: (state: any) => void) {
    // Store callback for polling updates
    this.gameStateCallback = callback
  }

  onPlayerJoined(callback: (player: any) => void) {
    this.playerJoinedCallback = callback
  }

  onPlayerLeft(callback: (playerId: string) => void) {
    this.playerLeftCallback = callback
  }

  onAnswerSubmitted(callback: (answer: any) => void) {
    this.answerSubmittedCallback = callback
  }

  onGameEnded(callback: (results: any) => void) {
    this.gameEndedCallback = callback
  }

  onError(callback: (error: string) => void) {
    this.errorCallback = callback
  }

  // Callback storage
  private gameStateCallback?: (state: any) => void
  private playerJoinedCallback?: (player: any) => void
  private playerLeftCallback?: (playerId: string) => void
  private answerSubmittedCallback?: (answer: any) => void
  private gameEndedCallback?: (results: any) => void
  private errorCallback?: (error: string) => void

  // Remove listeners
  removeAllListeners() {
    this.gameStateCallback = undefined
    this.playerJoinedCallback = undefined
    this.playerLeftCallback = undefined
    this.answerSubmittedCallback = undefined
    this.gameEndedCallback = undefined
    this.errorCallback = undefined
  }
}

export const socketService = new SocketService()
