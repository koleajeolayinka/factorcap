import Header from '../components/Header';
import Footer from '../components/Footer';
export default function SingleLobbyPage() {
  return (
    <>
      <Header />
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl p-8 shadow-[0_4px_8px_rgba(0,0,0,0.05)] border border-surface-container-low transition-all duration-300">
          <div className="text-center mb-8">
            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Join the Game</h1>
            <p className="font-body-md text-body-md text-outline">Configure your match and test your knowledge.</p>
          </div>
          <form action="/generating" className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface-variant mb-1" htmlFor="username">Username</label>
              <div className="relative">
                <input 
                  className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg px-4 py-3 font-body-lg text-body-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors duration-200 placeholder:text-outline/60" 
                  id="username" 
                  name="username" 
                  placeholder="Enter your display name" 
                  type="text" 
                  required
                />
              </div>
            </div>
            
            {/* Topic Dropdown */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface-variant mb-1" htmlFor="topic">Choose Topic</label>
              <div className="relative">
                <select 
                  className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg px-4 py-3 font-body-lg text-body-lg appearance-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors duration-200 cursor-pointer" 
                  id="topic" 
                  name="topic" 
                  required
                  defaultValue=""
                >
                  <option disabled value="">Select a category</option>
                  <option value="ai">Artificial Intelligence</option>
                  <option value="science">Science &amp; Nature</option>
                  <option value="pop">Pop Culture</option>
                  <option value="history">World History</option>
                  <option value="tech">Technology</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-outline">
                  <span className="material-symbols-outlined">expand_more</span>
                </div>
              </div>
            </div>
            
            {/* Action Button */}
            <div className="pt-4">
              <button 
                className="w-full bg-primary-container text-on-primary-container font-label-lg text-label-lg py-4 px-6 rounded-lg shadow-sm hover:bg-primary-fixed hover:shadow-md active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2" 
                type="submit"
              >
                <span className="material-symbols-outlined text-[20px]">smart_toy</span>
                Generate Questions with Gemini
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
