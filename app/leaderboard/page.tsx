"use client";

import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { db } from '../lib/firebase';
import { collectionGroup, getDocs } from 'firebase/firestore';

interface TopPlayer {
  id: string;
  name: string;
  score: number;
  correctCount: number;
}

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<TopPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const snapshot = await getDocs(collectionGroup(db, 'players'));
        const allPlayers: TopPlayer[] = [];
        
        snapshot.forEach(doc => {
          const data = doc.data();
          if (data.name && typeof data.score === 'number') {
            allPlayers.push({
              id: doc.id,
              name: data.name,
              score: data.score || 0,
              correctCount: data.correctCount || 0
            });
          }
        });

        // Group by name and keep the best score
        const bestScores = new Map<string, TopPlayer>();
        for (const p of allPlayers) {
          const existing = bestScores.get(p.name);
          if (!existing || p.score > existing.score) {
            bestScores.set(p.name, p);
          }
        }

        const uniquePlayers = Array.from(bestScores.values());
        // Sort descending by score
        uniquePlayers.sort((a, b) => b.score - a.score);

        setPlayers(uniquePlayers.slice(0, 50)); // top 50
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchLeaderboard();
  }, []);

  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col items-center p-4 md:p-8 mt-10 w-full max-w-3xl mx-auto">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-8">Global Leaderboard</h1>
        <div className="w-full bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-on-surface-variant animate-pulse">Loading top players...</div>
          ) : players.length === 0 ? (
            <div className="p-8 text-center text-on-surface-variant">No players found yet. Play a game to get on the board!</div>
          ) : (
            players.map((p, i) => (
              <div key={i} className="flex justify-between items-center p-6 border-b border-surface-variant last:border-0 hover:bg-surface-container-low transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex justify-center items-center font-bold shadow-sm ${i === 0 ? 'bg-amber-300 text-amber-900' : i === 1 ? 'bg-slate-300 text-slate-900' : i === 2 ? 'bg-amber-700 text-amber-100' : 'bg-primary-container text-on-primary-container'}`}>
                    {i+1}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body-lg font-bold text-on-surface">{p.name}</span>
                    <span className="text-sm text-on-surface-variant">{p.correctCount} correct answers</span>
                  </div>
                </div>
                <span className="font-headline-sm font-mono text-primary">{p.score} pts</span>
              </div>
            ))
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
