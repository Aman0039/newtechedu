export default function Loader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-600 border-t-stone-200" />
        <p className="text-xs tracking-widest text-stone-400">
          Loading...
        </p>
      </div>
    </div>
  );
}
