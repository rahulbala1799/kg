export interface Player {
  id: string
  name: string
  score: number
  isConnected: boolean
  currentAnswer?: string
  hasAnswered: boolean
}

export interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  timeLimit: number
}

export interface GameState {
  id: string
  code: string
  status: 'waiting' | 'playing' | 'finished'
  judge: {
    id: string
    name: string
  }
  players: Player[]
  currentQuestion?: Question
  questionIndex: number
  totalQuestions: number
  timeRemaining: number
  results?: {
    winner: Player
    leaderboard: Player[]
  }
}

export interface TriviaQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  explanation?: string
}

// Sample trivia questions - in production, these would come from your Neon database
export const SAMPLE_QUESTIONS: TriviaQuestion[] = [
  {
    id: '1',
    question: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 'Paris',
    category: 'Geography',
    difficulty: 'easy',
    explanation: 'Paris has been the capital of France since the 12th century.'
  },
  {
    id: '2',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctAnswer: 'Mars',
    category: 'Science',
    difficulty: 'easy',
    explanation: 'Mars appears red due to iron oxide on its surface.'
  },
  {
    id: '3',
    question: 'Who painted the Mona Lisa?',
    options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'],
    correctAnswer: 'Leonardo da Vinci',
    category: 'Art',
    difficulty: 'medium',
    explanation: 'Leonardo da Vinci painted the Mona Lisa between 1503-1519.'
  },
  {
    id: '4',
    question: 'What is the largest mammal in the world?',
    options: ['African Elephant', 'Blue Whale', 'Giraffe', 'Hippopotamus'],
    correctAnswer: 'Blue Whale',
    category: 'Science',
    difficulty: 'medium',
    explanation: 'The blue whale can grow up to 100 feet long and weigh 200 tons.'
  },
  {
    id: '5',
    question: 'In which year did World War II end?',
    options: ['1944', '1945', '1946', '1947'],
    correctAnswer: '1945',
    category: 'History',
    difficulty: 'medium',
    explanation: 'World War II ended on September 2, 1945, with Japan\'s formal surrender.'
  }
]

export class GameManager {
  private gameState: GameState
  private questions: TriviaQuestion[]
  private timer: NodeJS.Timeout | null = null

  constructor(gameCode: string, judgeId: string, judgeName: string) {
    this.gameState = {
      id: this.generateGameId(),
      code: gameCode,
      status: 'waiting',
      judge: { id: judgeId, name: judgeName },
      players: [],
      questionIndex: 0,
      totalQuestions: 0,
      timeRemaining: 0,
    }
    this.questions = this.shuffleQuestions([...SAMPLE_QUESTIONS])
  }

  private generateGameId(): string {
    return Math.random().toString(36).substr(2, 9)
  }

  private shuffleQuestions(questions: TriviaQuestion[]): TriviaQuestion[] {
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]]
    }
    return questions
  }

  addPlayer(playerId: string, playerName: string): Player {
    const player: Player = {
      id: playerId,
      name: playerName,
      score: 0,
      isConnected: true,
      hasAnswered: false,
    }
    this.gameState.players.push(player)
    return player
  }

  removePlayer(playerId: string): void {
    this.gameState.players = this.gameState.players.filter(p => p.id !== playerId)
  }

  startGame(): void {
    this.gameState.status = 'playing'
    this.gameState.totalQuestions = Math.min(this.questions.length, 10) // Limit to 10 questions
    this.nextQuestion()
  }

  nextQuestion(): void {
    if (this.gameState.questionIndex >= this.gameState.totalQuestions) {
      this.endGame()
      return
    }

    const question = this.questions[this.gameState.questionIndex]
    this.gameState.currentQuestion = {
      ...question,
      timeLimit: 30, // 30 seconds per question
    }
    this.gameState.timeRemaining = this.gameState.currentQuestion.timeLimit
    this.gameState.questionIndex++

    // Reset player answers
    this.gameState.players.forEach(player => {
      player.hasAnswered = false
      player.currentAnswer = undefined
    })

    this.startTimer()
  }

  private startTimer(): void {
    if (this.timer) {
      clearInterval(this.timer)
    }

    this.timer = setInterval(() => {
      this.gameState.timeRemaining--
      if (this.gameState.timeRemaining <= 0) {
        this.endQuestion()
      }
    }, 1000)
  }

  private endQuestion(): void {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }

    // Auto-advance to next question after 3 seconds
    setTimeout(() => {
      this.nextQuestion()
    }, 3000)
  }

  submitAnswer(playerId: string, answer: string): void {
    const player = this.gameState.players.find(p => p.id === playerId)
    if (!player || player.hasAnswered) return

    player.currentAnswer = answer
    player.hasAnswered = true

    // Check if answer is correct
    if (this.gameState.currentQuestion && answer === this.gameState.currentQuestion.correctAnswer) {
      player.score += this.calculateScore()
    }
  }

  private calculateScore(): number {
    if (!this.gameState.currentQuestion) return 0
    
    const baseScore = this.gameState.currentQuestion.difficulty === 'easy' ? 10 : 
                     this.gameState.currentQuestion.difficulty === 'medium' ? 20 : 30
    
    // Bonus for answering quickly
    const timeBonus = Math.floor(this.gameState.timeRemaining / 3)
    return baseScore + timeBonus
  }

  endGame(): void {
    this.gameState.status = 'finished'
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }

    // Sort players by score
    const leaderboard = [...this.gameState.players].sort((a, b) => b.score - a.score)
    const winner = leaderboard[0]

    this.gameState.results = {
      winner,
      leaderboard,
    }
  }

  getGameState(): GameState {
    return { ...this.gameState }
  }

  getPlayers(): Player[] {
    return [...this.gameState.players]
  }

  getCurrentQuestion(): Question | undefined {
    return this.gameState.currentQuestion
  }

  isGameActive(): boolean {
    return this.gameState.status === 'playing'
  }

  isGameFinished(): boolean {
    return this.gameState.status === 'finished'
  }
}
