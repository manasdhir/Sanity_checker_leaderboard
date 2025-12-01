import Leaderboard from "@/components/leaderboard";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8 bg-white dark:bg-black min-h-screen">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-black dark:text-white mb-2">
          RARE-VISION 2026
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-1">
          Robust AI for Rare Events in VCE
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500">
          ICPR 2026 Competition
        </p>
      </div>
      <Leaderboard />
    </div>
  );
}
