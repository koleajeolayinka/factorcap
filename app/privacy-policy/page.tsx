import Header from '../components/Header';
import Footer from '../components/Footer';

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-2xl bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_8px_rgba(0,0,0,0.05)] border border-surface-container-low">
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-6">Privacy Policy</h1>
          <p className="font-body-lg text-body-lg text-outline">
            Your privacy is important to us. This application respects user privacy and does not collect unnecessary personal information.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
