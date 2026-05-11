import Link from 'next/link';
import { Button, Card } from '@/components/ui';

/**
 * Landing page with hero, features, and CTA sections
 */
export default function LandingPage() {
  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'Groq AI',
      description: 'Lightning-fast AI powered by Groq. Get instant summaries, flashcards, and quiz generation from your documents.',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      title: 'Smart Flashcards',
      description: 'AI-generated flashcards from your documents. Study with 3D flip cards and track your favorites.',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      ),
      title: 'Voice Interview',
      description: 'Practice interviews with AI voice chat. Get real-time feedback and personalized question hints.',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      title: 'Resume AI',
      description: 'Upload your resume for AI analysis. Identify strengths, gaps, and get tailored interview questions.',
    },
  ];

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-navy min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text Content */}
            <div className="space-y-8 z-10">
              <h1 className="font-sora text-[48px] font-bold text-white leading-tight">
                Study Smarter<br />with AI
              </h1>
              <p className="font-dm text-[18px] text-sky-pale max-w-lg">
                Transform your study materials into interactive flashcards, quizzes, and personalized learning experiences powered by cutting-edge AI.
              </p>
              <div className="flex gap-4">
                <Link href="/register">
                  <Button variant="accent" className="text-base px-8 py-3">
                    Get Started
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="text-base px-8 py-3 border-white text-white hover:bg-white/10"
                  >
                    See Demo
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right: Floating Card Mockup */}
            <div className="relative hidden lg:block">
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-sky/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-sky-pale/10 rounded-full blur-3xl" />

              {/* Decorative Flashcard */}
              <div className="relative transform rotate-6 hover:rotate-0 transition-transform duration-500">
                <Card variant="cream" className="!p-8 max-w-sm shadow-2xl">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-sky/20 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <span className="font-sora text-xs font-semibold text-navy-light uppercase tracking-wide">
                      Flashcard #1
                    </span>
                  </div>
                  <h3 className="font-sora text-lg font-semibold text-navy mb-3">
                    What is the capital of France?
                  </h3>
                  <div className="bg-navy rounded-lg p-4">
                    <p className="font-dm text-sm text-sky-light">
                      Paris is the capital and largest city of France, known for the Eiffel Tower.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-4 text-cream-dark">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="font-dm text-xs">Tap to flip • Click heart to favorite</span>
                  </div>
                </Card>

                {/* Floating Elements */}
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-sky rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-gold rounded-lg px-3 py-1 shadow-lg">
                  <span className="font-sora text-xs font-bold text-black">AI Generated</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="animate-bounce">
            <svg className="w-6 h-6 text-sky-light/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-cream py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-sora text-3xl font-bold text-navy mb-4">
              Everything You Need to Excel
            </h2>
            <p className="font-dm text-navy-light max-w-2xl mx-auto">
              Powerful AI tools designed to transform how you learn and prepare for success.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} variant="cream" className="!p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-navy rounded-xl flex items-center justify-center mb-4 text-sky-light">
                  {feature.icon}
                </div>
                <h3 className="font-sora text-lg font-semibold text-navy mb-2">
                  {feature.title}
                </h3>
                <p className="font-dm text-sm text-navy-light leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="bg-navy-mid py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="font-sora text-2xl font-bold text-sky-light mb-4">
            Ready to Transform Your Study Routine?
          </h2>
          <p className="font-dm text-sky-pale mb-8 max-w-xl mx-auto">
            Join thousands of students using AI to learn faster and retain more.
          </p>
          <Link href="/register">
            <Button variant="accent" className="text-base px-8 py-3">
              Upload Your First PDF
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="font-sora text-sky-light font-bold text-lg mb-2">StudyAmigo</p>
          <p className="font-dm text-sm text-sky-light/50">
            Your AI-powered study companion
          </p>
        </div>
      </footer>
    </main>
  );
}
