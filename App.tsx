import React, { useState, useCallback, FormEvent } from 'react';
import { generateLogo } from './services/geminiService';
import Spinner from './components/Spinner';

const LOGO_STYLES = ['Minimalist', 'Vintage', 'Modern', 'Abstract'];
const COLOR_PALETTES = ['Any', 'Cool Blues', 'Warm Earth Tones', 'Vibrant Neons', 'Monochromatic', 'Custom'];
const LOGO_AMOUNTS = [1, 4];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [style, setStyle] = useState<string>(LOGO_STYLES[0]);
  const [colorPalette, setColorPalette] = useState<string>(COLOR_PALETTES[0]);
  const [customColor, setCustomColor] = useState<string>('');
  const [numberOfLogos, setNumberOfLogos] = useState<number>(LOGO_AMOUNTS[1]);
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);
    setSelectedImage(null);

    try {
      let colorsToUse = '';
      if (colorPalette === 'Custom') {
        colorsToUse = customColor;
      } else if (colorPalette !== 'Any') {
        colorsToUse = colorPalette;
      }
      
      const base64Images = await generateLogo(prompt, style, colorsToUse, numberOfLogos);
      setGeneratedImages(base64Images.map(img => `data:image/png;base64,${img}`));
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [prompt, style, isLoading, colorPalette, customColor, numberOfLogos]);

  const handleDownload = useCallback(() => {
    if (!selectedImage) return;

    const link = document.createElement('a');
    link.href = selectedImage;
    const safePrompt = prompt.trim().replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
    link.download = `${safePrompt || 'ai_logo'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [selectedImage, prompt]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
                    AI Logo Generator
                </span>
            </h1>
          <p className="mt-4 text-lg text-gray-400">
            Craft your perfect logo in seconds. Just describe your vision.
          </p>
        </header>

        <main>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mb-8">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., a wolf for a tech company"
                className="flex-grow bg-gray-800 border-2 border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                className="inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg"
              >
                {isLoading ? <Spinner /> : null}
                {isLoading ? 'Generating...' : 'Generate Logos'}
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <fieldset className="md:col-span-2">
                    <legend className="text-sm font-medium text-gray-400 mb-2">Select a style:</legend>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {LOGO_STYLES.map((styleOption) => (
                        <div key={styleOption}>
                            <input 
                                type="radio" 
                                id={styleOption} 
                                name="style" 
                                value={styleOption}
                                checked={style === styleOption}
                                onChange={(e) => setStyle(e.target.value)}
                                className="sr-only peer"
                                disabled={isLoading}
                            />
                            <label 
                                htmlFor={styleOption} 
                                className="block w-full text-center cursor-pointer rounded-lg border-2 border-gray-700 bg-gray-800 p-3 text-white hover:bg-gray-700 peer-checked:ring-2 peer-checked:ring-indigo-500 peer-checked:border-indigo-500 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 transition-colors"
                            >
                                {styleOption}
                            </label>
                        </div>
                        ))}
                    </div>
                </fieldset>
                <fieldset>
                    <legend className="text-sm font-medium text-gray-400 mb-2">Number of logos:</legend>
                     <select
                        value={numberOfLogos}
                        onChange={(e) => setNumberOfLogos(Number(e.target.value))}
                        disabled={isLoading}
                        className="w-full bg-gray-800 border-2 border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 h-full"
                     >
                        {LOGO_AMOUNTS.map(amount => (
                            <option key={amount} value={amount}>{amount}</option>
                        ))}
                     </select>
                </fieldset>
            </div>


            <fieldset>
                <legend className="text-sm font-medium text-gray-400 mb-2">Select a color palette:</legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {COLOR_PALETTES.map((palette) => (
                    <div key={palette}>
                        <input 
                            type="radio" 
                            id={palette.replace(/\s+/g, '-')} 
                            name="palette" 
                            value={palette}
                            checked={colorPalette === palette}
                            onChange={(e) => setColorPalette(e.target.value)}
                            className="sr-only peer"
                            disabled={isLoading}
                        />
                        <label 
                            htmlFor={palette.replace(/\s+/g, '-')} 
                            className="block w-full text-center cursor-pointer rounded-lg border-2 border-gray-700 bg-gray-800 p-3 text-white hover:bg-gray-700 peer-checked:ring-2 peer-checked:ring-indigo-500 peer-checked:border-indigo-500 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 transition-colors"
                        >
                            {palette}
                        </label>
                    </div>
                    ))}
                </div>
                {colorPalette === 'Custom' && (
                  <div className="mt-3 animate-fade-in">
                      <input
                          type="text"
                          value={customColor}
                          onChange={(e) => setCustomColor(e.target.value)}
                          placeholder="e.g., navy blue, gold, white"
                          className="w-full bg-gray-800 border-2 border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                          disabled={isLoading}
                      />
                  </div>
                )}
            </fieldset>
          </form>

          <div className="w-full min-h-[24rem] bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-2xl flex items-center justify-center p-4 transition-all duration-300">
            {isLoading && (
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">Conjuring up your masterpieces...</p>
              </div>
            )}
            {error && !isLoading && (
              <div className="text-center text-red-400">
                <svg xmlns="http://www.w.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="font-semibold">Oops! Something went wrong.</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
            {generatedImages && !isLoading && (
               <div className="grid grid-cols-2 gap-4 w-full h-full animate-fade-in">
                 {generatedImages.map((image, index) => (
                   <img
                     key={index}
                     src={image}
                     alt={`Generated Logo ${index + 1}`}
                     onClick={() => setSelectedImage(image)}
                     className={`w-full h-full object-contain rounded-lg cursor-pointer transition-all duration-200 ${selectedImage === image ? 'ring-4 ring-offset-4 ring-offset-gray-800 ring-indigo-500' : 'ring-2 ring-transparent hover:ring-gray-600'}`}
                   />
                 ))}
               </div>
            )}
            {!generatedImages && !isLoading && !error && (
               <div className="text-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="font-semibold">Your generated logos will appear here.</p>
                <p className="text-sm">Let your creativity flow!</p>
               </div>
            )}
          </div>
          {generatedImages && !isLoading && (
            <div className="mt-6 text-center animate-fade-in">
                <button
                    onClick={handleDownload}
                    disabled={!selectedImage}
                    className="inline-flex items-center justify-center bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Selected Logo
                </button>
            </div>
          )}
        </main>
        
        <footer className="text-center mt-8">
            <p className="text-gray-500 text-sm">Powered by Gemini on Google Cloud</p>
        </footer>
      </div>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;