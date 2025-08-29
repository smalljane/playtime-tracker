'use client'

import { useState, useEffect } from "react";

export default function Home() {
    const [startTime, setStartTime] = useState<number | null>(null);
    const [totalPlaytime, setTotalPlaytime] = useState<number>(0);

    useEffect(() => {
        if (typeof window !== "undefined") {
            // Access localStorage only on the client
            const storedPlaytime = parseInt(localStorage.getItem("totalPlaytime") || "0", 10);
            setTotalPlaytime(storedPlaytime);
        }
    }, []);

    const userId = "testUser"

    const sendData = async (action: string) => {
        await fetch("/api/play", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, action, timestamp: Date.now() })
        });
    };

    const startPlaying = () => {
        const now = Date.now();
        setStartTime(now);
        localStorage.setItem("startTime", now.toString());
        console.log('clicked start')
        sendData("start");
    };

    const stopPlaying = () => {
        if (startTime) {
            const endTime = Date.now();
            const sessionTime = Math.round((endTime - startTime) / 60000);
            setTotalPlaytime(totalPlaytime + sessionTime);
            localStorage.setItem("totalPlaytime", (totalPlaytime + sessionTime).toString());
            setStartTime(null);
            console.log('clicked stop')
            sendData("stop");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 w-full max-w-md text-center space-y-6">
                <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-8 tracking-tight">
                    🎮 Playtime Tracker
                </h1>
                
                <div className="space-y-4">
                    <button 
                        onClick={startPlaying} 
                        disabled={!!startTime}
                        className="w-full py-4 px-6 text-lg font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:opacity-50 disabled:cursor-not-allowed bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl"
                    >
                        {startTime ? "🔴 Playing..." : "▶️ Start Playing"}
                    </button>
                    
                    <button 
                        onClick={stopPlaying} 
                        disabled={!startTime}
                        className="w-full py-4 px-6 text-lg font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:opacity-50 disabled:cursor-not-allowed bg-red-500 hover:bg-red-600 text-white shadow-lg hover:shadow-xl"
                    >
                        ⏹️ Stop Playing
                    </button>
                </div>
                
                <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                        <span className="font-medium">Total Playtime Today:</span>
                        <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 ml-2">
                            {totalPlaytime} minutes
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}