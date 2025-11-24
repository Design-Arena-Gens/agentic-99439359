import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';

export async function POST(request: NextRequest) {
  try {
    const { prompt, aspectRatio } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Use FLUX.1 [dev] model which is free on Replicate
    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN || '',
    });

    // Determine dimensions based on aspect ratio
    let width = 1024;
    let height = 1024;

    if (aspectRatio === '9:16') {
      width = 768;
      height = 1344;
    } else if (aspectRatio === '16:9') {
      width = 1344;
      height = 768;
    }

    const output = await replicate.run(
      "black-forest-labs/flux-dev" as any,
      {
        input: {
          prompt: prompt,
          width: width,
          height: height,
          num_outputs: 1,
          guidance_scale: 3.5,
          num_inference_steps: 28,
        }
      }
    );

    // The output is an array of URLs
    const imageUrl = Array.isArray(output) ? output[0] : output;

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
