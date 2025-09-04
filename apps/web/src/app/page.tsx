import { Button } from '@sibyl/ui';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-purple-900/20 dark:to-indigo-900/20">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Sibyl
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Your spiritual guide for psychedelic preparation, journeying, and integration. 
            Navigate your inner world with intention, reflection, and growth.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/auth/signin">Sign In</Link>
            </Button>
            <Button variant="outline" asChild size="lg">
              <Link href="/auth/signup">Sign Up</Link>
            </Button>
            <Button variant="outline" asChild size="lg">
              <Link href="/api-doc">API Documentation</Link>
            </Button>
          </div>
        </div>
        
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Daily Check-ins</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Track your mood, set intentions, and maintain awareness of your mental state.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Journaling</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Document your experiences, insights, and reflections across different journey phases.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-3">Integration Tools</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Process and integrate your experiences with guided prompts and AI insights.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
