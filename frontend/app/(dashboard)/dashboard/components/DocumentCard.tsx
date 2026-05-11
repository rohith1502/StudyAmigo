import React, { useState } from 'react';
import Link from 'next/link';
import { Card, Button } from '@/components/ui';
import { Document } from '@/types';

/**
 * DocumentCard component props
 */
interface DocumentCardProps {
  document: Document;
  onDelete: (id: string) => void;
}

/**
 * Document card component
 * Displays document info with action buttons
 */
export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onDelete }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDelete = () => {
    onDelete(document._id);
    setShowDeleteModal(false);
  };

  return (
    <>
      <Card variant="cream" className="flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-sora text-sm font-semibold text-navy truncate" title={document.originalName}>
              {document.originalName}
            </h3>
            <p className="font-dm text-xs text-navy-light mt-1">
              {formatDate(document.uploadedAt)} • {document.fileSizeKB} KB
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-auto pt-3 border-t border-cream-dark/30">
          <Link href={`/dashboard/documents/${document._id}`} className="flex-1">
            <Button variant="outline" className="w-full text-xs py-2">
              View PDF
            </Button>
          </Link>
          
          <Link href={`/dashboard/flashcards/${document._id}`} className="flex-1">
            <Button variant="accent" className="w-full text-xs py-2">
              Flashcards
            </Button>
          </Link>
          
          <Link href={`/dashboard/quiz/${document._id}`} className="flex-1">
            <Button variant="primary" className="w-full text-xs py-2">
              Quiz
            </Button>
          </Link>
        </div>

        {/* Delete Button */}
        <button
          onClick={() => setShowDeleteModal(true)}
          className="mt-3 font-dm text-xs text-sky hover:text-sky-light transition-colors self-start"
        >
          Delete document
        </button>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card variant="navy" className="max-w-sm w-full mx-4">
            <h3 className="font-sora text-lg font-semibold text-white mb-2">
              Delete Document?
            </h3>
            <p className="font-dm text-sm text-sky-light/70 mb-6">
              This will permanently delete &quot;{document.originalName}&quot; and all associated flashcards and quiz results.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="accent"
                className="flex-1 text-xs bg-sky"
                onClick={handleDelete}
              >
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
};
