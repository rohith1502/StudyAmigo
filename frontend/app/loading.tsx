/**
 * Root loading state
 */
export default function RootLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-cream">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-cream-dark rounded-full" />
          <div className="absolute inset-0 w-12 h-12 border-4 border-sky rounded-full border-t-transparent animate-spin" />
        </div>
        <p className="font-sora text-sm text-sky animate-pulse">StudyAmigo</p>
      </div>
    </div>
  );
}
