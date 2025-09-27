# KG Trivia Game

A real-time multiplayer trivia game built with Next.js, Socket.IO, and optimized for Vercel deployment.

## Features

- 🎮 **Real-time Multiplayer**: One judge, unlimited players
- 📱 **Mobile Optimized**: PWA with responsive design
- 🔗 **QR Code Integration**: Easy player connection via QR codes
- ⚡ **Vercel Optimized**: Built for seamless deployment
- 🎨 **Neon UI**: Cyberpunk-inspired design with glowing effects
- 🔄 **Live Updates**: Real-time game state synchronization

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom neon theme
- **Real-time**: Socket.IO for WebSocket communication
- **QR Codes**: qrcode library for player connection
- **Deployment**: Vercel with serverless functions
- **Database**: Neon (to be configured)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Vercel account (for deployment)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/rahulbala1799/kg.git
cd kg
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp env.example .env.local
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Game Flow

### Judge (Game Creator)
1. Visit `/judge` to create a new game
2. Share the game code or QR code with players
3. Start the game when players are ready
4. Control question flow and view real-time results

### Players
1. Scan QR code or enter game code at `/player/[gameCode]`
2. Enter name and join the game
3. Answer trivia questions in real-time
4. View live leaderboard and final results

## Deployment on Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on every push

### Environment Variables for Vercel

```bash
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NODE_ENV=production
NEXT_PUBLIC_SOCKET_URL=https://your-app.vercel.app
```

## Project Structure

```
kg/
├── app/                    # Next.js 14 app directory
│   ├── api/socket/         # Socket.IO API route
│   ├── judge/              # Judge interface
│   ├── player/[gameCode]/  # Player interface
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── lib/                    # Utility libraries
│   ├── game.ts             # Game logic and types
│   └── socket.ts           # Socket.IO client service
├── public/                 # Static assets
│   ├── manifest.json       # PWA manifest
│   └── sw.js              # Service worker
├── vercel.json            # Vercel configuration
└── package.json           # Dependencies
```

## Game Features

### Real-time Communication
- WebSocket connections for instant updates
- Automatic reconnection handling
- Connection status indicators

### Mobile Optimization
- Progressive Web App (PWA) support
- Touch-friendly interface
- Responsive design for all screen sizes
- Offline capability with service worker

### Game Mechanics
- Multiple choice trivia questions
- Time-limited answers
- Real-time scoring system
- Live leaderboard updates
- Judge-controlled game flow

## Customization

### Adding Questions
Edit `lib/game.ts` to add more trivia questions or integrate with your Neon database.

### Styling
Modify `tailwind.config.js` and `app/globals.css` to customize the neon theme.

### Game Rules
Adjust game logic in `lib/game.ts` (time limits, scoring, question flow).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub.
