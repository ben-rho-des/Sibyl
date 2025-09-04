import { NextResponse } from 'next/server';
import { generateOpenApiDocument } from 'trpc-openapi';
import { appRouter } from '@sibyl/trpc';

export async function GET() {
  try {
    const openApiDocument = generateOpenApiDocument(appRouter, {
      title: 'Sibyl API',
      description: 'API for Sibyl - A spiritual guide app for psychedelic preparation, journeying, and integration',
      version: '1.0.0',
      baseUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
      docsUrl: '/api-doc',
      tags: [
        { name: 'auth', description: 'Authentication and user management' },
        { name: 'journal', description: 'Journal entries and reflections' },
        { name: 'insights', description: 'AI-powered insights and analysis' },
        { name: 'sessions', description: 'Trip session management' },
        { name: 'daily', description: 'Daily check-ins and mood tracking' },
        { name: 'assessments', description: 'Psychological assessments and questionnaires' },
      ],
    });

    return NextResponse.json(openApiDocument);
  } catch (error) {
    console.error('Error generating OpenAPI document:', error);
    return NextResponse.json(
      { error: 'Failed to generate API documentation' },
      { status: 500 }
    );
  }
}
