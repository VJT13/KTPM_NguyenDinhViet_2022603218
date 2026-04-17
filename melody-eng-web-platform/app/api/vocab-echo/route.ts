import { NextResponse } from 'next/server';
import { aiService } from '@/lib/aiService';

export async function POST(req: Request) {
    try {
        const { content } = await req.json();
        const quiz = await aiService.generateVocabQuiz(content);
        return NextResponse.json(quiz);
    } catch (error) {
        console.error('Vocab Echo API error:', error);
        return NextResponse.json({ error: 'Failed to generate quiz' }, { status: 500 });
    }
}
