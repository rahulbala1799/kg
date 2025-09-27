import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  return new Response(JSON.stringify({ 
    message: 'Ann\'s Birthday Trivia API ready!',
    status: 'connected',
    birthday: '30th Birthday Party! 🎂'
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Birthday party action completed!',
      data: body
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(JSON.stringify({ 
      success: false, 
      message: 'Birthday party error'
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}