import React, { useState, useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Layers,
  BarChart3,
  Clock,
  Play,
  BookOpen,
  CheckCircle2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import flashcardService from '../../services/flashcardService'
import aiService from '../../services/aiService'
import Spinner from '../../Components/common/Spinner'
import EmptyState from '../../Components/common/EmptyState'
import Button from '../../Components/common/Button'
import Modal from '../../Components/common/Modal'
import Flashcard from '../../Components/flashcard/Flashcard'

const FlashcardPage = () => {
  const { id: documentId } = useParams()
  const [flashcardSet, setFlashcardSet] = useState(null)
  const [flashcards, setFlashcards] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [reviewedIds, setReviewedIds] = useState([])
  const [isStudying, setIsStudying] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const hasCards = useMemo(() => flashcards.length > 0, [flashcards])

  const starredCount = useMemo(
    () => flashcards.filter((card) => Boolean(card?.isStarred)).length,
    [flashcards]
  )

  const reviewedCount = useMemo(() => {
    const backendReviewed = flashcards.filter(
      (card) => Boolean(card?.isReviewed) || Number(card?.reviewCount || 0) > 0
    ).length
    const sessionReviewed = flashcards.filter((card, idx) =>
      reviewedIds.includes(card?._id || idx)
    ).length
    return Math.min(flashcards.length, Math.max(backendReviewed, sessionReviewed))
  }, [flashcards, reviewedIds])

  const progressPercent = useMemo(() => {
    if (!flashcards.length) return 0
    return Math.round((reviewedCount / flashcards.length) * 100)
  }, [flashcards.length, reviewedCount])

  const fetchFlashcards = async () => {
    setLoading(true)
    try {
      const res = await flashcardService.getFlashcardsForDocument(documentId)
      const firstSet = res.data?.[0]
      const cards = firstSet?.cards || []
      setFlashcardSet(firstSet || null)
      setFlashcards(cards)
      setCurrentCardIndex(0)
      setReviewedIds([])
      setIsStudying(false)
    } catch (error) {
      toast.error(error.message || 'Failed to load flashcards')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (documentId) fetchFlashcards()
  }, [documentId])

  const handleGenerateFlashcards = async () => {
    setGenerating(true)
    try {
      await aiService.generateFlashcards(documentId)
      toast.success('Flashcards generated successfully')
      fetchFlashcards()
    } catch (error) {
      toast.error(error.message || 'Failed to generate flashcards')
    } finally {
      setGenerating(false)
    }
  }

  const handleReview = async (index) => {
    const card = flashcards[index]
    if (!card) return
    const key = card._id || index
    setReviewedIds((prev) => (prev.includes(key) ? prev : [...prev, key]))
    try {
      await flashcardService.reviewFlashcard(card._id, index)
    } catch (error) {
      toast.error(error.message || 'Failed to review flashcard')
    }
  }

  const handleNextCard = () => {
    if (!hasCards) return
    handleReview(currentCardIndex)
    setCurrentCardIndex((prev) => (prev + 1) % flashcards.length)
  }

  const handlePrevCard = () => {
    if (!hasCards) return
    handleReview(currentCardIndex)
    setCurrentCardIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
  }

  const handleStartStudy = () => {
    if (!hasCards) return
    handleReview(currentCardIndex)
    setIsStudying(true)
  }

  const handleToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStarFlashcard(cardId)
      setFlashcards((prevCards) =>
        prevCards.map((card) =>
          card._id === cardId ? { ...card, isStarred: !card.isStarred } : card
        )
      )
    } catch (error) {
      toast.error(error.message || 'Failed to toggle star')
    }
  }

  const handleDeleteFlashcardSet = async () => {
    if (!flashcardSet?._id) return
    setDeleting(true)
    try {
      await flashcardService.deleteFlashcardSet(flashcardSet._id)
      toast.success('Flashcard set deleted successfully')
      setIsDeleteModalOpen(false)
      setFlashcardSet(null)
      setFlashcards([])
      setReviewedIds([])
      setIsStudying(false)
    } catch (error) {
      toast.error(error.message || 'Failed to delete flashcard set')
    } finally {
      setDeleting(false)
    }
  }

  const setTitle =
    flashcardSet?.title ||
    flashcardSet?.name ||
    flashcardSet?.documentTitle ||
    'Document Flashcard Set'

  const setDescription =
    flashcardSet?.description ||
    `Review and practice key concepts from this document (${flashcards.length} cards).`

  const statusLabel =
    flashcards.length > 0 && reviewedCount >= flashcards.length
      ? 'Completed'
      : reviewedCount > 0
      ? 'In Progress'
      : 'Ready to Study'

  const renderFlashcardContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-[45vh]">
          <Spinner size="lg" />
        </div>
      )
    }

    if (!hasCards) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
          <EmptyState
            title="No Flashcards"
            description="Generate flashcards for this document to start practicing."
          />
          <Button
            onClick={handleGenerateFlashcards}
            disabled={generating}
            className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white"
          >
            {generating ? (
              <Spinner size="sm" />
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Create Flashcards
              </>
            )}
          </Button>
        </div>
      )
    }

    if (isStudying) {
      const currentCard = flashcards[currentCardIndex]

      return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/70">
                <BookOpen className="h-3.5 w-3.5" />
                FLASHCARDS
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">{setTitle}</h2>
            </div>

            <button
              type="button"
              onClick={() => setIsStudying(false)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Back
            </button>
          </div>

          <div className="flex flex-col items-center gap-6">
            <Flashcard flashcard={currentCard} onToggleStar={handleToggleStar} />

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Button
                variant="secondary"
                onClick={handlePrevCard}
                disabled={flashcards.length <= 1}
              >
                <ChevronLeft className="mr-1.5 h-4 w-4" />
                Previous
              </Button>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700">
                {`${currentCardIndex + 1} / ${flashcards.length}`}
              </span>

              <Button
                variant="secondary"
                onClick={handleNextCard}
                disabled={flashcards.length <= 1}
              >
                Next
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/70">
            <BookOpen className="h-3.5 w-3.5" />
            FLASHCARDS
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/70">
            {statusLabel === 'Completed' ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <BarChart3 className="h-3.5 w-3.5" />
            )}
            {statusLabel}
          </span>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-100 to-purple-50 text-violet-700 shadow-2xs">
            <Layers className="h-9 w-9" strokeWidth={1.9} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{setTitle}</h2>
            <p className="mt-1 text-sm text-slate-500 line-clamp-2">{setDescription}</p>

            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/90 px-3.5 py-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                  <Layers className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Cards</p>
                  <p className="text-base font-bold text-slate-900">{flashcards.length}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/90 px-3.5 py-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <BarChart3 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Starred</p>
                  <p className="text-base font-bold text-slate-900">{starredCount}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600">Study Progress</span>
            <span className="text-slate-700">
              {reviewedCount}/{flashcards.length} reviewed ({progressPercent}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#7c3aed] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <hr className="border-slate-100" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              {reviewedCount > 0
                ? `Card ${currentCardIndex + 1} of ${flashcards.length} ready`
                : 'Start reviewing your generated cards'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleStartStudy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-600"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Study Now</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
        <div>
          <Link
            to="/flashcards"
            className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </div>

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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateFlashcards}
              disabled={generating}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:opacity-50"
            >
              {generating ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Create Flashcards</span>
                </>
              )}
            </button>

            {hasCards && (
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Set
              </Button>
            )}
          </div>
        </div>

        {renderFlashcardContent()}

        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Confirm Delete"
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this flashcard set? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                className="bg-red-600 hover:bg-red-700 focus:ring-red-500/50"
                disabled={deleting}
                onClick={handleDeleteFlashcardSet}
              >
                {deleting ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default FlashcardPage