import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <div className="bg-white border border-dashed border-gray-300 rounded-lg p-8 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      {description && <p className="mt-1 text-gray-600">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export default EmptyState;