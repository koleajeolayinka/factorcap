import Header from '../components/Header';
import Footer from '../components/Footer';

export default function HowToPlayPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_8px_rgba(0,0,0,0.05)] border border-surface-container-low text-center">
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-6">How to Play</h1>
          <p className="font-body-lg text-body-lg text-outline">
            1. The Host creates a room and shares the code.<br/>
            2. Players join the room with their display name.<br/>
            3. Answer FACT or CAP for the AI generated statements.<br/>
            4. The faster you answer correctly, the more points you earn!<br/>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
