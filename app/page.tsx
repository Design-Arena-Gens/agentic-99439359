'use client';

import { useState } from 'react';
import Image from 'next/image';

const prompts = [
  {
    id: 1,
    title: "Industrial Treadmill",
    prompt: "Close-up shot in 9:16 vertical aspect ratio, realistic style. Feet walking on industrial treadmill, treadmill belt has visible redlining map texture, symbolic of economic struggle, photorealistic, dramatic lighting, professional photography",
    aspectRatio: "9:16"
  },
  {
    id: 2,
    title: "Wealth vs Income",
    prompt: "Simple infographic in 9:16 vertical aspect ratio. Gold exponential curve rising upward labeled WEALTH, blue flat horizontal line labeled INCOME, clean graphic design, black background, professional data visualization",
    aspectRatio: "9:16"
  },
  {
    id: 3,
    title: "Broken Escalator",
    prompt: "9:16 vertical aspect ratio, realistic style. Young person in 2024 clothing looking up at broken rusted escalator in urban setting, cold blue lighting, urban decay, symbolic of broken economic mobility, photorealistic, dramatic composition",
    aspectRatio: "9:16"
  },
  {
    id: 4,
    title: "Detroit Factory Worker",
    prompt: "16:9 aspect ratio, realistic style. 1960s Detroit auto factory worker welding on assembly line, sparks flying, golden hour light through factory windows, kodachrome film style, photorealistic, detailed face expression, proud blue collar worker, cinematic lighting",
    aspectRatio: "16:9"
  }
];

export default function Home() {
  const [generating, setGenerating] = useState<number | null>(null);
  const [images, setImages] = useState<{ [key: number]: string }>({});
  const [error, setError] = useState<string | null>(null);

  const generateImage = async (id: number, prompt: string, aspectRatio: string) => {
    setGenerating(id);
    setError(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, aspectRatio }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const data = await response.json();
      setImages(prev => ({ ...prev, [id]: data.imageUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setGenerating(null);
    }
  };

  const generateAll = async () => {
    for (const item of prompts) {
      if (!images[item.id]) {
        await generateImage(item.id, item.prompt, item.aspectRatio);
        // Wait a bit between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">Economic Narrative Image Generator</h1>

        <div className="mb-8 text-center">
          <button
            onClick={generateAll}
            disabled={generating !== null}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            {generating !== null ? 'Generating...' : 'Generate All Images'}
          </button>
        </div>

        {error && (
          <div className="bg-red-600 text-white p-4 rounded-lg mb-8">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {prompts.map((item) => (
            <div key={item.id} className="bg-gray-800 rounded-lg p-6 shadow-lg">
              <h2 className="text-2xl font-bold mb-4">{item.title}</h2>
              <p className="text-gray-300 mb-4 text-sm">{item.prompt}</p>
              <p className="text-gray-400 mb-4 text-xs">Aspect Ratio: {item.aspectRatio}</p>

              {images[item.id] ? (
                <div className="relative w-full bg-gray-700 rounded-lg overflow-hidden">
                  <img
                    src={images[item.id]}
                    alt={item.title}
                    className="w-full h-auto"
                  />
                  <a
                    href={images[item.id]}
                    download={`${item.title.toLowerCase().replace(/\s+/g, '-')}.png`}
                    className="absolute top-2 right-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
                  >
                    Download
                  </a>
                </div>
              ) : (
                <button
                  onClick={() => generateImage(item.id, item.prompt, item.aspectRatio)}
                  disabled={generating !== null}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors"
                >
                  {generating === item.id ? 'Generating...' : 'Generate Image'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
