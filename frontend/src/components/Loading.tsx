function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-2 py-4">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent"
      />
      <span>{label}</span>
    </div>
  );
}

export default Loading;