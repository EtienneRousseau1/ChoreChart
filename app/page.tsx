"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

// Default values
const DEFAULT_ROOMMATES = ["Etienne", "Andrew", "Samar", "Chadvik"];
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
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold tracking-tight mb-8">Chore Chart</h1>

        {/* Current Week Section */}
        <Card className="mb-6 border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">This Week&apos;s Chores</CardTitle>
              <Badge variant="secondary" className="text-base px-3 py-1">
                Week {currentWeek}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {roommates.map((roommate, index) => (
                <div
                  key={index}
                  className="bg-muted rounded-lg p-4 flex justify-between items-center border"
                >
                  <strong className="text-lg">{roommate}</strong>
                  <span className="text-lg font-medium">{currentAssignments[index] || "—"}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Rotation Table */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>4-Week Rotation Schedule</CardTitle>
            <CardDescription>
              View the complete rotation schedule for all weeks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Week</TableHead>
                  {roommates.map((roommate, index) => (
                    <TableHead key={index}>{roommate}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rotation.map((weekAssignments, weekIndex) => {
                  const weekNum = weekIndex + 1;
                  const isCurrentWeek = weekNum === currentWeek;
                  return (
                    <TableRow
                      key={weekIndex}
                      className={isCurrentWeek ? "bg-muted font-semibold" : ""}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          Week {weekNum}
                          {isCurrentWeek && (
                            <Badge variant="secondary" className="text-xs">
                              Current
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      {weekAssignments.map((chore, choreIndex) => (
                        <TableCell key={choreIndex}>
                          {chore}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>
              Customize roommate names, chores, and rotation start date
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Roommate Names */}
            <div className="space-y-2">
              <Label htmlFor="roommates">Roommate Names</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {roommates.map((roommate, index) => (
                  <Input
                    key={index}
                    id={`roommate-${index}`}
                    value={roommate}
                    onChange={(e) => handleRoommateChange(index, e.target.value)}
                    placeholder={`Roommate ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Chore Names */}
            <div className="space-y-2">
              <Label htmlFor="chores">Chore Names</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {chores.map((chore, index) => (
                  <Input
                    key={index}
                    id={`chore-${index}`}
                    value={chore}
                    onChange={(e) => handleChoreChange(index, e.target.value)}
                    placeholder={`Chore ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date (Week 1 begins on this date)</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="max-w-xs"
              />
              <p className="text-sm text-muted-foreground">
                The rotation automatically updates every week based on this date.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

