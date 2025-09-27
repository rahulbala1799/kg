import { Pool } from 'pg'

// Database connection pool
let pool: Pool | null = null

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
  }
  return pool
}

// Initialize database tables
export async function initializeDatabase() {
  const pool = getPool()
  
  try {
    // Create games table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        game_code VARCHAR(10) UNIQUE NOT NULL,
        judge_id VARCHAR(255) NOT NULL,
        judge_name VARCHAR(255) NOT NULL,
        status VARCHAR(20) DEFAULT 'waiting',
        current_question_id INTEGER,
        question_index INTEGER DEFAULT 0,
        total_questions INTEGER DEFAULT 0,
        time_remaining INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create players table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
        player_id VARCHAR(255) NOT NULL,
        player_name VARCHAR(255) NOT NULL,
        score INTEGER DEFAULT 0,
        is_connected BOOLEAN DEFAULT true,
        current_answer TEXT,
        has_answered BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(game_id, player_id)
      )
    `)

    // Create questions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        question TEXT NOT NULL,
        options TEXT[] NOT NULL,
        correct_answer VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        difficulty VARCHAR(20) DEFAULT 'medium',
        explanation TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create game_questions table (for tracking which questions are used in each game)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS game_questions (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
        question_id INTEGER REFERENCES questions(id),
        question_order INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Insert sample questions if they don't exist
    const questionCount = await pool.query('SELECT COUNT(*) FROM questions')
    if (parseInt(questionCount.rows[0].count) === 0) {
      const sampleQuestions = [
        {
          question: '🎂 What milestone birthday is Ann celebrating today?',
          options: ['25th', '28th', '30th', '35th'],
          correct_answer: '30th',
          category: 'Birthday Fun',
          difficulty: 'easy',
          explanation: 'Ann is celebrating her fabulous 30th birthday today! 🎉'
        },
        {
          question: '🎉 What do you traditionally blow out on a birthday cake?',
          options: ['Sparklers', 'Candles', 'Balloons', 'Confetti'],
          correct_answer: 'Candles',
          category: 'Birthday Traditions',
          difficulty: 'easy',
          explanation: 'Blowing out birthday candles while making a wish is a beloved tradition!'
        },
        {
          question: '🎈 Which song is most commonly sung at birthday parties?',
          options: ['Celebration', 'Happy Birthday', 'Party Time', 'Birthday Bash'],
          correct_answer: 'Happy Birthday',
          category: 'Birthday Fun',
          difficulty: 'easy',
          explanation: 'Happy Birthday to You is the most recognized song in the English language!'
        },
        {
          question: '🎁 What do people usually give at birthday parties?',
          options: ['Homework', 'Gifts', 'Bills', 'Chores'],
          correct_answer: 'Gifts',
          category: 'Birthday Traditions',
          difficulty: 'easy',
          explanation: 'Giving gifts is a wonderful way to show love and celebrate someone special!'
        },
        {
          question: '🥳 What makes a 30th birthday extra special?',
          options: ['It\'s just another day', 'Entering a new decade', 'Nothing special', 'Same as 29th'],
          correct_answer: 'Entering a new decade',
          category: 'Milestone Birthdays',
          difficulty: 'easy',
          explanation: 'Turning 30 marks entering a new decade of life - a major milestone worth celebrating!'
        },
        {
          question: '🎊 What\'s the best way to celebrate Ann\'s birthday?',
          options: ['Sleep all day', 'With friends and family', 'Ignore it', 'Work overtime'],
          correct_answer: 'With friends and family',
          category: 'Birthday Celebrations',
          difficulty: 'easy',
          explanation: 'Celebrating with loved ones makes birthdays truly special and memorable!'
        },
        {
          question: '🍰 What\'s typically served at birthday parties besides cake?',
          options: ['Vegetables only', 'Ice cream', 'Plain bread', 'Water only'],
          correct_answer: 'Ice cream',
          category: 'Birthday Food',
          difficulty: 'easy',
          explanation: 'Ice cream and cake go perfectly together at birthday celebrations!'
        },
        {
          question: '🎪 What makes this trivia game perfect for Ann\'s party?',
          options: ['It\'s boring', 'It brings everyone together', 'It\'s too hard', 'Nobody likes games'],
          correct_answer: 'It brings everyone together',
          category: 'Party Games',
          difficulty: 'easy',
          explanation: 'Games like this create fun memories and bring friends together to celebrate!'
        }
      ]

      for (const q of sampleQuestions) {
        await pool.query(
          'INSERT INTO questions (question, options, correct_answer, category, difficulty, explanation) VALUES ($1, $2, $3, $4, $5, $6)',
          [q.question, q.options, q.correct_answer, q.category, q.difficulty, q.explanation]
        )
      }
    }

    console.log('Database initialized successfully')
  } catch (error) {
    console.error('Error initializing database:', error)
    throw error
  }
}

// Game management functions
export async function createGame(gameCode: string, judgeId: string, judgeName: string) {
  const pool = getPool()
  const result = await pool.query(
    'INSERT INTO games (game_code, judge_id, judge_name) VALUES ($1, $2, $3) RETURNING *',
    [gameCode, judgeId, judgeName]
  )
  return result.rows[0]
}

export async function getGame(gameCode: string) {
  const pool = getPool()
  const result = await pool.query('SELECT * FROM games WHERE game_code = $1', [gameCode])
  return result.rows[0]
}

export async function updateGameStatus(gameCode: string, status: string, currentQuestionId?: number, questionIndex?: number, totalQuestions?: number, timeRemaining?: number) {
  const pool = getPool()
  const result = await pool.query(
    'UPDATE games SET status = $1, current_question_id = $2, question_index = $3, total_questions = $4, time_remaining = $5, updated_at = CURRENT_TIMESTAMP WHERE game_code = $6 RETURNING *',
    [status, currentQuestionId, questionIndex, totalQuestions, timeRemaining, gameCode]
  )
  return result.rows[0]
}

// Player management functions
export async function addPlayer(gameCode: string, playerId: string, playerName: string) {
  const pool = getPool()
  const game = await getGame(gameCode)
  if (!game) throw new Error('Game not found')
  
  const result = await pool.query(
    'INSERT INTO players (game_id, player_id, player_name) VALUES ($1, $2, $3) ON CONFLICT (game_id, player_id) DO UPDATE SET player_name = $3, is_connected = true, updated_at = CURRENT_TIMESTAMP RETURNING *',
    [game.id, playerId, playerName]
  )
  return result.rows[0]
}

export async function getPlayers(gameCode: string) {
  const pool = getPool()
  const result = await pool.query(
    'SELECT p.* FROM players p JOIN games g ON p.game_id = g.id WHERE g.game_code = $1 ORDER BY p.score DESC',
    [gameCode]
  )
  return result.rows
}

export async function updatePlayerAnswer(gameCode: string, playerId: string, answer: string) {
  const pool = getPool()
  const result = await pool.query(
    'UPDATE players SET current_answer = $1, has_answered = true, updated_at = CURRENT_TIMESTAMP FROM games WHERE players.game_id = games.id AND games.game_code = $2 AND players.player_id = $3 RETURNING players.*',
    [answer, gameCode, playerId]
  )
  return result.rows[0]
}

export async function updatePlayerScore(gameCode: string, playerId: string, score: number) {
  const pool = getPool()
  const result = await pool.query(
    'UPDATE players SET score = score + $1, updated_at = CURRENT_TIMESTAMP FROM games WHERE players.game_id = games.id AND games.game_code = $2 AND players.player_id = $3 RETURNING players.*',
    [score, gameCode, playerId]
  )
  return result.rows[0]
}

// Question management functions
export async function getRandomQuestions(limit: number = 10) {
  const pool = getPool()
  const result = await pool.query(
    'SELECT * FROM questions ORDER BY RANDOM() LIMIT $1',
    [limit]
  )
  return result.rows
}

export async function getQuestionById(questionId: number) {
  const pool = getPool()
  const result = await pool.query('SELECT * FROM questions WHERE id = $1', [questionId])
  return result.rows[0]
}
