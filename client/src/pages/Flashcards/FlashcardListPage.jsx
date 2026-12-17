import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layers, Plus, FileText, X, ArrowRight } from 'lucide-react'
import flashcardService from '../../services/flashcardService'
import documentService from '../../services/documentService'
import Spinner from '../../Components/common/Spinner'
import EmptyState from '../../Components/common/EmptyState'
import FlashcardSetCard from '../../Components/flashcard/FlashcardSetCard.jsx'
import toast from 'react-hot-toast'

const FlashcardListPage = () => {
  const navigate = useNavigate()
  const [flashcardSets, setFlashcardSets] = useState([])
  const [loading, setLoading] = useState(true)

  // Modal state for choosing a document to create flashcards from
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [documents, setDocuments] = useState([])
  const [docsLoading, setDocsLoading] = useState(false)
  const [selectedDocId, setSelectedDocId] = useState('')

  useEffect(() => {
    const fetchFlashcardSets = async () => {
      try {
        const res = await flashcardService.getAllFlashcardSets()
        console.log('Flashcard sets:', res.data)
        setFlashcardSets(res.data || [])
      } catch (error) {
        console.error('Error fetching flashcard sets:', error)
        toast.error(error.message || 'Failed to load flashcard sets')
      } finally {
        setLoading(false)
      }
    }
    fetchFlashcardSets()
  }, [])

  const openCreateFlashcardsModal = async () => {
    setIsCreateModalOpen(true)
    if (documents.length > 0) return

    setDocsLoading(true)
    try {
      const res = await documentService.getDocuments()
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
      setDocuments(list)
      if (list.length > 0) {
        setSelectedDocId(list[0]._id || list[0].id || '')
      }
    } catch (error) {
      console.error('Error fetching documents for flashcard creation:', error)
      toast.error(error?.message || 'Failed to load documents')
    } finally {
      setDocsLoading(false)
    }
  }

  const handleGoToDocumentFlashcards = (e) => {
    e.preventDefault()
    if (!selectedDocId) {
      toast.error('Please select a document first')
      return
    }
    setIsCreateModalOpen(false)
    navigate(`/documents/${selectedDocId}`)
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <Spinner size="lg" />
        </div>
      )
    }

    if (flashcardSets.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
          <EmptyState
            title="No Flashcard Sets"
            description="You haven't created any flashcard sets yet."
          />
          <button
            type="button"
            onClick={openCreateFlashcardsModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Flashcards</span>
          </button>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {flashcardSets.map((set) => (
          <FlashcardSetCard key={set._id} flashcardSet={set} />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                All Flashcard Sets
              </h1>
              <p className="text-sm text-slate-500">
                Review and memorize key concepts with AI-generated flashcards.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateFlashcardsModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] w-fit"
          >
            <Plus className="h-4 w-4" />
            <span>Create Flashcards</span>
          </button>
        </div>

        <div>{renderContent()}</div>
      </div>

      {/* Document Selection Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 space-y-1">
              <h2 className="text-lg font-bold text-slate-900">Create Flashcards</h2>
              <p className="text-sm text-slate-500">
                Select a document to open its study workspace and generate flashcards.
              </p>
            </div>

            {docsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Spinner size="md" />
              </div>
            ) : documents.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
                No documents found. Upload a document first to create flashcards from it.
              </div>
            ) : (
              <form onSubmit={handleGoToDocumentFlashcards} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="flashcard-doc-select"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Choose Document
                  </label>
                  <div className="relative">
                    <select
                      id="flashcard-doc-select"
                      value={selectedDocId}
                      onChange={(e) => setSelectedDocId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                    >
                      {documents.map((doc) => {
                        const docId = doc._id || doc.id
                        return (
                          <option key={docId} value={docId}>
                            {doc.title || doc.fileName || 'Untitled Document'}
                          </option>
                        )
                      })}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7c3aed] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6d28d9]"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default FlashcardListPage