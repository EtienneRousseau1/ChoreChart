# Chore Chart - Weekly Rotation Manager

A Next.js 16 web app for managing weekly chore rotations among roommates. Automatically updates every week based on a start date.

## Features

- **4-Week Rotation System**: Each roommate gets a different chore each week
- **Automatic Weekly Updates**: The app automatically switches to the new week every 7 days
- **Real-time Updates**: Uses setInterval to check for week changes hourly
- **Editable Settings**: Customize roommate names, chore names, and start date
- **Local Storage**: All settings are saved in the browser's localStorage
- **Clean UI**: Built with Tailwind CSS for a modern, responsive design

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Deploying on Vercel

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Test locally**:
   ```bash
   npm run dev
   ```
   Verify everything works at `http://localhost:3000`

3. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

4. **Deploy on Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will automatically detect Next.js
   - Click "Deploy"
   - Your app will be available at `your-project-name.vercel.app`

That's it! The app will automatically deploy and update whenever you push to your main branch.

## How It Works

### Rotation Logic

The app uses a 4-week rotation where:
- Week 1: Each roommate gets assigned chores in order [Chore1, Chore2, Chore3, Chore4]
- Week 2: Chores shift by one position [Chore2, Chore3, Chore4, Chore1]
- Week 3: Chores shift by two positions [Chore3, Chore4, Chore1, Chore2]
- Week 4: Chores shift by three positions [Chore4, Chore1, Chore2, Chore3]
- After Week 4, it cycles back to Week 1

This ensures everyone does every chore over the 4-week period.

### Automatic Weekly Switching

The current week is calculated using:
```typescript
currentWeek = ((daysSinceStart / 7) % 4) + 1
```

The app checks for week changes every hour using `setInterval`, so the UI updates automatically without requiring a page reload.

## Tech Stack

- **Next.js 16** with App Router
- **TypeScript**
- **Tailwind CSS** for styling
- **React Hooks** (useState, useEffect)
- **LocalStorage** for data persistence

## Project Structure

```
ChoreChart/
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main page component
│   └── globals.css     # Tailwind CSS imports
├── package.json
├── next.config.mjs
├── tsconfig.json
├── tailwind.config.js
└── postcss.config.js
```

## License

MIT

