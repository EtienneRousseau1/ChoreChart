"use client";

import { useState, useEffect } from "react";

// Default values
const DEFAULT_ROOMMATES = ["Etienne", "Roommate 2", "Roommate 3", "Roommate 4"];
const DEFAULT_CHORES = ["Kitchen", "Bathroom", "Common Area", "Trash & Recycling"];

// Get default start date (today)
const getDefaultStartDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

/**
 * Calculate the current week number (1-4) based on the start date.
 * 
 * The rotation works as follows:
 * - Week 1 starts on the user-selected start date
 * - Each week lasts 7 days
 * - After week 4, it cycles back to week 1
 * 
 * Formula: ((daysSinceStart / 7) % 4) + 1
 * This gives us a repeating cycle of 1, 2, 3, 4, 1, 2, 3, 4...
 */
function calculateCurrentWeek(startDate: string): number {
  const start = new Date(startDate);
  const today = new Date();
  
  // Reset time to midnight for accurate day calculation
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  // Calculate days since start
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Calculate week number (1-4) with modulo
  // If diffDays is negative (start date is in future), return 1
  if (diffDays < 0) return 1;
  
  const weekNumber = (Math.floor(diffDays / 7) % 4) + 1;
  return weekNumber;
}

/**
 * Generate the 4-week rotation schedule.
 * 
 * Rotation logic:
 * - Each roommate gets a different chore each week
 * - The chores shift by one position each week for each roommate
 * - This creates a fair rotation where everyone does every chore over 4 weeks
 * 
 * Example rotation:
 * Week 1: [Chore1, Chore2, Chore3, Chore4]
 * Week 2: [Chore2, Chore3, Chore4, Chore1] (shifted by 1)
 * Week 3: [Chore3, Chore4, Chore1, Chore2] (shifted by 2)
 * Week 4: [Chore4, Chore1, Chore2, Chore3] (shifted by 3)
 */
function generateRotation(roommates: string[], chores: string[]): string[][] {
  const rotation: string[][] = [];
  
  for (let week = 0; week < 4; week++) {
    const weekAssignments: string[] = [];
    for (let i = 0; i < 4; i++) {
      // Shift chore assignment by week number
      const choreIndex = (i + week) % 4;
      weekAssignments.push(chores[choreIndex]);
    }
    rotation.push(weekAssignments);
  }
  
  return rotation;
}

export default function Home() {
  // Load from localStorage or use defaults
  const [roommates, setRoommates] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("roommates");
      return saved ? JSON.parse(saved) : DEFAULT_ROOMMATES;
    }
    return DEFAULT_ROOMMATES;
  });

  const [chores, setChores] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("chores");
      return saved ? JSON.parse(saved) : DEFAULT_CHORES;
    }
    return DEFAULT_CHORES;
  });

  const [startDate, setStartDate] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("startDate");
      return saved || getDefaultStartDate();
    }
    return getDefaultStartDate();
  });

  // Calculate current week - this updates automatically
  const [currentWeek, setCurrentWeek] = useState(1);

  // Generate rotation schedule
  const rotation = generateRotation(roommates, chores);

  // Get current week's assignments
  const currentAssignments = rotation[currentWeek - 1] || [];

  /**
   * Automatic weekly switching:
   * 
   * We use setInterval to check the current week periodically.
   * This ensures the UI updates automatically without requiring a page reload.
   * The check runs every hour to catch week transitions.
   */
  useEffect(() => {
    // Calculate initial week
    setCurrentWeek(calculateCurrentWeek(startDate));

    // Set up interval to check for week changes (check every hour)
    const interval = setInterval(() => {
      const newWeek = calculateCurrentWeek(startDate);
      setCurrentWeek(newWeek);
    }, 60 * 60 * 1000); // 1 hour in milliseconds

    return () => clearInterval(interval);
  }, [startDate]);

  // Save to localStorage whenever values change
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("roommates", JSON.stringify(roommates));
    }
  }, [roommates]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("chores", JSON.stringify(chores));
    }
  }, [chores]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("startDate", startDate);
      // Recalculate week when start date changes
      setCurrentWeek(calculateCurrentWeek(startDate));
    }
  }, [startDate]);

  // Handlers for editing roommates
  const handleRoommateChange = (index: number, value: string) => {
    const newRoommates = [...roommates];
    newRoommates[index] = value;
    setRoommates(newRoommates);
  };

  // Handlers for editing chores
  const handleChoreChange = (index: number, value: string) => {
    const newChores = [...chores];
    newChores[index] = value;
    setChores(newChores);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Chore Chart</h1>

        {/* Current Week Section */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">This Week&apos;s Chores</h2>
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold">
              Week {currentWeek}
            </span>
          </div>
          <div className="space-y-3">
            {roommates.map((roommate, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex justify-between items-center"
              >
                <strong className="text-lg">{roommate}</strong>
                <span className="text-lg">{currentAssignments[index] || "—"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rotation Table */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">4-Week Rotation Schedule</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 border-b">Week</th>
                  {roommates.map((roommate, index) => (
                    <th
                      key={index}
                      className="px-4 py-3 text-left font-semibold text-gray-700 border-b"
                    >
                      {roommate}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rotation.map((weekAssignments, weekIndex) => {
                  const weekNum = weekIndex + 1;
                  const isCurrentWeek = weekNum === currentWeek;
                  return (
                    <tr
                      key={weekIndex}
                      className={`hover:bg-gray-50 ${
                        isCurrentWeek ? "bg-indigo-50 font-semibold" : ""
                      }`}
                    >
                      <td
                        className={`px-4 py-3 border-b ${
                          isCurrentWeek ? "text-indigo-600" : "text-gray-700"
                        }`}
                      >
                        Week {weekNum}
                        {isCurrentWeek && (
                          <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
                            Current
                          </span>
                        )}
                      </td>
                      {weekAssignments.map((chore, choreIndex) => (
                        <td
                          key={choreIndex}
                          className={`px-4 py-3 border-b ${
                            isCurrentWeek ? "text-indigo-700" : "text-gray-600"
                          }`}
                        >
                          {chore}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Settings Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Settings</h2>

          {/* Roommate Names */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Roommate Names
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {roommates.map((roommate, index) => (
                <input
                  key={index}
                  type="text"
                  value={roommate}
                  onChange={(e) => handleRoommateChange(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={`Roommate ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Chore Names */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chore Names
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {chores.map((chore, index) => (
                <input
                  key={index}
                  type="text"
                  value={chore}
                  onChange={(e) => handleChoreChange(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder={`Chore ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Start Date */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date (Week 1 begins on this date)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              The rotation automatically updates every week based on this date.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

