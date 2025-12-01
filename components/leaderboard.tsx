"use client";

import React, { useState, useEffect } from "react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  problemsSolved: number;
  avatar: string;
}

const Leaderboard: React.FC = () => {
  const [currentLeaderboard, setCurrentLeaderboard] = useState<
    LeaderboardEntry[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchLeaderboard = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/leaderboard");
      if (response.ok) {
        const data = await response.json();
        setCurrentLeaderboard(data.leaderboard || []);
      } else {
        console.error("Failed to fetch leaderboard");
        setCurrentLeaderboard([]);
      }
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    // Refresh every 30 seconds
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, []);

  const topThree = currentLeaderboard.slice(0, 3);
  const remaining = currentLeaderboard.slice(3);

  // Show empty state if no submissions yet
  if (!isLoading && currentLeaderboard.length === 0) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-black dark:text-white mb-2">
            Leaderboard
          </h2>
        </div>

        {/* Empty State */}
        <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm p-12 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
            No Submissions Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The competition is waiting for its first participants to submit
            their results.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Be the first to make your mark on the leaderboard!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-black dark:text-white mb-2">
          Leaderboard
          {isLoading && <span className="ml-2 text-lg">🔄</span>}
        </h2>
      </div>

      {/* Top 3 Podium */}
      <div className="flex justify-center items-end gap-4 mb-8">
        {/* 2nd Place - Only show if exists */}
        {topThree[1] && (
          <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center w-48 h-64 flex flex-col justify-between">
            <div>
              <div className="text-4xl mb-2">{topThree[1].avatar || "🔬"}</div>
              <div className="text-lg font-bold text-black dark:text-white mb-1">
                #{topThree[1].rank}
              </div>
              <div className="text-sm font-medium text-black dark:text-white mb-2 truncate">
                {topThree[1].username}
              </div>
            </div>
            <div>
              <div className="text-xl font-mono text-black dark:text-white mb-1">
                {topThree[1].score.toLocaleString()}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {topThree[1].problemsSolved} problems
              </div>
            </div>
          </div>
        )}

        {/* 1st Place - Always show if any participants exist */}
        {topThree[0] && (
          <div className="bg-white dark:bg-black border-2 border-yellow-400 dark:border-yellow-500 rounded-lg p-6 text-center w-52 h-72 flex flex-col justify-between">
            <div>
              <div className="text-5xl mb-2">{topThree[0].avatar || "🔬"}</div>
              <div className="text-xl font-bold text-black dark:text-white mb-1">
                #{topThree[0].rank} 👑
              </div>
              <div className="text-base font-medium text-black dark:text-white mb-2 truncate">
                {topThree[0].username}
              </div>
            </div>
            <div>
              <div className="text-2xl font-mono text-black dark:text-white mb-1">
                {topThree[0].score.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {topThree[0].problemsSolved} problems
              </div>
            </div>
          </div>
        )}

        {/* 3rd Place - Only show if exists */}
        {topThree[2] && (
          <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center w-48 h-64 flex flex-col justify-between">
            <div>
              <div className="text-4xl mb-2">{topThree[2].avatar || "🔬"}</div>
              <div className="text-lg font-bold text-black dark:text-white mb-1">
                #{topThree[2].rank}
              </div>
              <div className="text-sm font-medium text-black dark:text-white mb-2 truncate">
                {topThree[2].username}
              </div>
            </div>
            <div>
              <div className="text-xl font-mono text-black dark:text-white mb-1">
                {topThree[2].score.toLocaleString()}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {topThree[2].problemsSolved} problems
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Remaining Rankings - Only show if there are participants beyond top 3 */}
      {remaining.length > 0 && (
        <div className="bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm">
          <div className="grid grid-cols-5 gap-4 p-4 border-b border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900">
            <div className="font-semibold text-black dark:text-white">Rank</div>
            <div className="font-semibold text-black dark:text-white">User</div>
            <div className="font-semibold text-black dark:text-white">
              Score
            </div>
            <div className="font-semibold text-black dark:text-white">
              Problems
            </div>
            <div className="font-semibold text-black dark:text-white">
              Avatar
            </div>
          </div>

          <div className="divide-y divide-gray-300 dark:divide-gray-600">
            {remaining.map((entry: LeaderboardEntry) => (
              <div
                key={entry.rank}
                className="grid grid-cols-5 gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
              >
                <div className="flex items-center">
                  <span className="font-mono text-black dark:text-white">
                    #{entry.rank}
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="text-black dark:text-white font-medium truncate">
                    {entry.username}
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="font-mono text-black dark:text-white">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="font-mono text-black dark:text-white">
                    {entry.problemsSolved}
                  </span>
                </div>
                <div className="flex items-center justify-center">
                  <span className="text-2xl">{entry.avatar || "🔬"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
