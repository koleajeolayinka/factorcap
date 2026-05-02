"use client";

import CompactHeader from '../../components/CompactHeader';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createRoom, RoomSettings } from '../../utils/gameApi';

export default function HostSettingsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const hostName = (formData.get('hostName') as string || '').trim() || 'Host';
    const settings: RoomSettings = {
      topic: formData.get('topic') as string,
      questionCount: parseInt(formData.get('questionCount') as string, 10),
      timerDuration: parseInt(formData.get('timerDuration') as string, 10),
    };

    try {
      const res = await createRoom(settings);
      const roomId = res.roomId;
      
      // Store host name so the room page can use it when auto-joining
      sessionStorage.setItem('factorcap_player_name', hostName);
      router.push(`/multi/room/${roomId}`);
    } catch (error) {
      console.error("Error creating room:", error);
      alert("Failed to create room.");
      setIsLoading(false);
    }
  }

  return (
    <>
      <CompactHeader title="Host Setup" />
      <main className="flex-grow w-full max-w-[1200px] mx-auto p-6 md:p-8 flex justify-center items-start">
        {/* Setup Card */}
        <div className="w-full max-w-lg bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-surface-container-low flex flex-col gap-8 mt-4 md:mt-6">
          <div className="flex flex-col gap-1 text-center md:text-left">
            <h1 className="font-headline-md text-headline-md text-on-surface">Game Settings</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Configure the parameters for your room before inviting players.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Field: Your Name */}
            <div className="flex flex-col gap-1 relative">
              <label className="font-label-md text-label-md text-on-surface-variant ml-1">Your Name</label>
              <input name="hostName" type="text" placeholder="Enter your display name" maxLength={20} required className="w-full bg-surface-container-lowest border border-outline rounded-lg px-4 py-[14px] font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
            </div>

            {/* Field: Choose Topic */}
            <div className="flex flex-col gap-1 relative">
              <label className="font-label-md text-label-md text-on-surface-variant ml-1">Choose Topic</label>
              <div className="relative group">
                <select name="topic" className="w-full bg-surface-container-lowest border border-outline rounded-lg px-4 py-[14px] font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer hover:border-on-surface-variant appearance-none">
                  <option value="general">General Knowledge</option>
                  <option value="science">Science &amp; Nature</option>
                  <option value="history">World History</option>
                  <option value="pop">Pop Culture</option>
                  <option value="tech">Technology</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none group-hover:text-on-surface-variant transition-colors">expand_more</span>
              </div>
            </div>
            
            {/* Field: Number of Questions */}
            <div className="flex flex-col gap-1 relative">
              <label className="font-label-md text-label-md text-on-surface-variant ml-1">Number of Questions</label>
              <div className="relative group">
                <select name="questionCount" defaultValue="10" className="w-full bg-surface-container-lowest border border-outline rounded-lg px-4 py-[14px] font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer hover:border-on-surface-variant appearance-none">
                  <option value="5">5 Questions (Quick Match)</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                  <option value="20">20 Questions (Marathon)</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none group-hover:text-on-surface-variant transition-colors">expand_more</span>
              </div>
            </div>
            
            {/* Field: Timer duration */}
            <div className="flex flex-col gap-1 relative">
              <label className="font-label-md text-label-md text-on-surface-variant ml-1">Timer duration</label>
              <div className="relative group">
                <select name="timerDuration" defaultValue="15" className="w-full bg-surface-container-lowest border border-outline rounded-lg px-4 py-[14px] font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer hover:border-on-surface-variant appearance-none">
                  <option value="10">10 seconds per question</option>
                  <option value="15">15 seconds per question</option>
                  <option value="20">20 seconds per question</option>
                  <option value="30">30 seconds per question</option>
                  <option value="0">No timer (Relaxed Mode)</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none group-hover:text-on-surface-variant transition-colors">expand_more</span>
              </div>
            </div>
            
            {/* Action Area */}
            <div className="pt-2 mt-1">
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-primary text-on-primary font-label-lg text-label-lg py-4 px-6 rounded-full hover:bg-on-primary-fixed-variant active:scale-[0.98] transition-all shadow-[0_2px_8px_rgba(0,109,54,0.25)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-on-primary"></div>
                ) : (
                  <>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>rocket_launch</span>
                    Create Room
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

