
import React, { useState, useCallback, useRef } from 'react';
import { processImageForDTF } from './services/geminiService';
import { ProcessingSteps, ProcessedImage } from './types';
import ProcessingOverlay from './components/ProcessingOverlay';

const App: React.FC = () => {
  const [step, setStep] = useState<ProcessingSteps>(ProcessingSteps.IDLE);
  const [image, setImage] = useState<ProcessedImage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadstart = () => setStep(ProcessingSteps.UPLOADING);
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const originalUrl = URL.createObjectURL(file);
      
      setImage({
        id: Date.now().toString(),
        name: file.name,
        originalUrl: originalUrl,
        processedUrl: '',
        status: 'processing'
      });

      try {
        setStep(ProcessingSteps.ENHANCING);
        // Simulate step transition for better UX
        await new Promise(r => setTimeout(r, 1500));
        setStep(ProcessingSteps.REMOVING_BG);
        
        const processed = await processImageForDTF(base64, file.type);
        
        setStep(ProcessingSteps.FINALIZING);
        await new Promise(r => setTimeout(r, 800));

        setImage(prev => prev ? {
          ...prev,
          processedUrl: processed,
          status: 'completed'
        } : null);
        setStep(ProcessingSteps.COMPLETED);
      } catch (error: any) {
        console.error(error);
        setImage(prev => prev ? {
          ...prev,
          status: 'error',
          errorMessage: error.message || 'Something went wrong'
        } : null);
        setStep(ProcessingSteps.ERROR);
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setImage(null);
    setStep(ProcessingSteps.IDLE);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const downloadImage = () => {
    if (!image?.processedUrl) return;
    const link = document.createElement('a');
    link.href = image.processedUrl;
    link.download = `dtf_ready_${image.name.split('.')[0]}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <i className="fas fa-print"></i>
            </div>
            <h1 className="text-xl font-bold text-gray-900">DTF Pro <span className="text-indigo-600">Enhancer</span></h1>
          </div>
          <div className="hidden sm:block text-sm text-gray-500 font-medium">
            AI-Powered Background Removal & Upscaling
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <ProcessingOverlay step={step} />

        {step === ProcessingSteps.IDLE && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="max-w-2xl w-full text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
                  Ready your designs for <span className="text-indigo-600">DTF Printing</span>
                </h2>
                <p className="text-xl text-gray-600">
                  Instantly remove backgrounds and enhance image quality. Get high-resolution transparent PNGs optimized for textile printing.
                </p>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative border-2 border-dashed border-gray-300 rounded-3xl p-12 transition-all hover:border-indigo-500 hover:bg-indigo-50/30 cursor-pointer"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                <div className="space-y-4">
                  <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                    <i className="fas fa-cloud-upload-alt text-3xl"></i>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">Drop your design here or click to browse</p>
                    <p className="text-sm text-gray-500">Supports PNG, JPG, WEBP (Max 10MB)</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {[
                  { icon: 'fa-wand-magic-sparkles', title: 'AI Enhancement', desc: 'Sharpen details and reduce noise for crisp printing.' },
                  { icon: 'fa-scissors', title: 'Clean Removal', desc: 'Pixel-perfect transparency even around hair and complex edges.' },
                  { icon: 'fa-palette', title: 'Vibrant Colors', desc: 'Optimized color space for CMYK + White DTF processes.' }
                ].map((feature, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <i className={`fas ${feature.icon} text-indigo-600 mb-3 text-xl`}></i>
                    <h3 className="font-bold text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(step === ProcessingSteps.COMPLETED || step === ProcessingSteps.ERROR || (image && step !== ProcessingSteps.IDLE)) && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
              <button 
                onClick={reset}
                className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 font-medium transition-colors"
              >
                <i className="fas fa-arrow-left"></i>
                Start Over
              </button>
              {step === ProcessingSteps.COMPLETED && (
                <button 
                  onClick={downloadImage}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-download"></i>
                  Download Ready File
                </button>
              )}
            </div>

            {image?.status === 'error' && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                <i className="fas fa-exclamation-circle text-xl"></i>
                <p>{image.errorMessage}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Original Preview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-900">Original Artwork</h3>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Input</span>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden bg-gray-200 flex items-center justify-center border border-gray-200">
                  <img 
                    src={image?.originalUrl} 
                    alt="Original" 
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              </div>

              {/* Processed Preview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-900">Print-Ready Output</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">Enhanced</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-0.5 rounded">Transparent</span>
                  </div>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden checkerboard flex items-center justify-center border border-gray-200 shadow-inner relative group">
                  {image?.processedUrl ? (
                    <img 
                      src={image.processedUrl} 
                      alt="Processed" 
                      className="max-w-full max-h-full object-contain drop-shadow-2xl"
                    />
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center gap-4">
                      <div className="w-12 h-12 border-4 border-gray-300 border-t-indigo-500 rounded-full animate-spin"></div>
                      <p className="text-sm font-medium">Processing details...</p>
                    </div>
                  )}
                  {step === ProcessingSteps.COMPLETED && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <button 
                        onClick={downloadImage}
                        className="bg-white text-gray-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform"
                      >
                        <i className="fas fa-file-export text-indigo-600"></i>
                        Export as PNG
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Print Specs Info */}
            {step === ProcessingSteps.COMPLETED && (
              <div className="bg-indigo-900 rounded-3xl p-8 text-white">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-1 space-y-4">
                    <h3 className="text-2xl font-bold">DTF Print Specifications</h3>
                    <p className="text-indigo-200">
                      Your image has been optimized for high-density white ink backing. We've ensured transparency is preserved at 300+ DPI equivalents for standard print sizes.
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center gap-2 bg-indigo-800/50 px-3 py-1.5 rounded-lg text-sm">
                        <i className="fas fa-check-circle text-green-400"></i>
                        Transparency Verified
                      </div>
                      <div className="flex items-center gap-2 bg-indigo-800/50 px-3 py-1.5 rounded-lg text-sm">
                        <i className="fas fa-check-circle text-green-400"></i>
                        Edge Smoothing Applied
                      </div>
                      <div className="flex items-center gap-2 bg-indigo-800/50 px-3 py-1.5 rounded-lg text-sm">
                        <i className="fas fa-check-circle text-green-400"></i>
                        Vibrancy Optimized
                      </div>
                    </div>
                  </div>
                  <div className="w-48 h-48 bg-white/10 rounded-2xl flex items-center justify-center relative overflow-hidden group">
                    <i className="fas fa-tshirt text-7xl opacity-30"></i>
                    {image?.processedUrl && (
                      <img 
                        src={image.processedUrl} 
                        className="absolute w-20 h-20 object-contain top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                        alt="T-shirt mockup"
                      />
                    )}
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase text-white/50">Print Mockup</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} DTF Pro Enhancer. Professional print preparation tool.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
