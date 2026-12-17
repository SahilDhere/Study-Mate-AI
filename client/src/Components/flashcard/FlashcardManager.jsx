import React, { useState, useEffect } from 'react'
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  ArrowLeft,
  Sparkles,
  Brain,
  BookOpen,
} from 'lucide-react'
import toast from 'react-hot-toast'
import moment from 'moment'
import aiService from '../../services/aiService.js'
import flashcardService from '../../services/flashcardService.js'
import Spinner from '../common/Spinner.jsx'
import Modal from '../common/Modal'
import Flashcard from './Flashcard.jsx'

const FlashcardManager = ({ documentId }) => {
  const [flashcardSets, setFlashcardSets] = useState([])
  const [selectedSet, setSelectedSet] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [setToDelete, setSetToDelete] = useState(null)

  const fetchFlashcardSets = async () => {
    setLoading(true)
    try {
      const res = await flashcardService.getFlashcardsForDocument(documentId)
      setFlashcardSets(res?.data || [])
    } catch (error) {
      toast.error(error.message || 'Failed to load flashcard sets')
      console.error('Error fetching flashcard sets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (documentId) {
      fetchFlashcardSets()
    }
  }, [documentId])

  const handleGenerateFlashcards = async () => {
    setGenerating(true)
    try {
      await aiService.generateFlashcards(documentId)
      toast.success('Flashcards generated successfully')
      fetchFlashcardSets()
    } catch (error) {
      toast.error(error.message || 'Failed to generate flashcards')
      console.error('Error generating flashcards:', error)
    } finally {
      setGenerating(false)
    }
  }

  const handleReview = async (cardIndex) => {
    const currentCard = selectedSet?.cards?.[cardIndex]
    if (!currentCard) return

    try {
      await flashcardService.reviewFlashcard(currentCard._id, cardIndex)
      toast.success('Flashcard reviewed')
    } catch (error) {
      toast.error(error.message || 'Failed to review flashcard')
      console.error('Error reviewing flashcard:', error)
    }
  }

  const handleNextCard = () => {
    if (!selectedSet?.cards?.length) return
    handleReview(currentCardIndex)
    setCurrentCardIndex((prevIndex) => (prevIndex + 1) % selectedSet.cards.length)
  }

  const handlePreviousCard = () => {
    if (!selectedSet?.cards?.length) return
    handleReview(currentCardIndex)
    setCurrentCardIndex(
      (prevIndex) => (prevIndex - 1 + selectedSet.cards.length) % selectedSet.cards.length
    )
  }

  const handleToggle = async (cardId) => {
    if (!cardId) return
    try {
      const res = await flashcardService.toggleStarFlashcard(cardId)
      const updatedSet = res.data
      setFlashcardSets((prev) =>
        prev.map((set) => (set._id === updatedSet._id ? updatedSet : set))
      )
      if (selectedSet?._id === updatedSet._id) {
        setSelectedSet(updatedSet)
      }
      toast.success('Flashcard starred updated')
    } catch (error) {
      toast.error(error.message || 'Failed to update flashcard')
      console.error('Error toggling flashcard:', error)
    }
  }

  const handleDeleteRequest = (e, set) => {
    e.stopPropagation()
    setSetToDelete(set)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!setToDelete?._id) return
    setDeleting(true)
    try {
      await flashcardService.deleteFlashcardSet(setToDelete._id)
      toast.success('Flashcard set deleted')
      setIsDeleteModalOpen(false)
      if (selectedSet?._id === setToDelete._id) {
        setSelectedSet(null)
      }
      setSetToDelete(null)
      fetchFlashcardSets()
    } catch (error) {
      toast.error(error.message || 'Failed to delete flashcard set')
      console.error('Error deleting flashcard set:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleSelectSet = (set) => {
    setSelectedSet(set)
    setCurrentCardIndex(0)
  }

  const renderFlashcardView = () => {
    if (!selectedSet) return null
    const cards = selectedSet.cards || []
    const currentCard = cards[currentCardIndex]
    const progressPercent = cards.length
      ? Math.round(((currentCardIndex + 1) / cards.length) * 100)
      : 0

    return (
      <div className="p-5 sm:p-7 space-y-6">
        {/* Top Deck Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <button
            type="button"
            onClick={() => setSelectedSet(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to sets</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              Card {cards.length ? currentCardIndex + 1 : 0} of {cards.length}
            </span>
          </div>
        </div>

        {/* Deck Progress Bar */}
        {cards.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-500">
              <span>{selectedSet.documentId?.title || 'Flashcard Set'}</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#7c3aed] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Flashcard */}
        {currentCard ? (
          <Flashcard
            flashcard={currentCard}
            onToggleStar={() => handleToggle(currentCard._id)}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm text-slate-600">
            No cards available in this set.
          </div>
        )}

        {/* Previous / Next Controls */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handlePreviousCard}
            disabled={!cards.length}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-violet-200 hover:bg-violet-50/60 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={handleNextCard}
            disabled={!cards.length}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  const renderSetList = () => {
    if (loading) {
      return (
        <div className="flex min-h-[240px] items-center justify-center p-6">
          <Spinner size="lg" />
        </div>
      )
    }

    if (flashcardSets.length === 0) {
      return (
        <div className="p-7 sm:p-10">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3.5 rounded-2xl border border-dashed border-violet-200 bg-gradient-to-br from-[#faf8ff] to-white p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <Brain className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                No flashcard sets yet
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-500">
                Generate flashcards from your document to start learning and reinforce key concepts.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateFlashcards}
              disabled={generating}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Spinner size="sm" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Flashcards</span>
                </>
              )}
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="p-5 sm:p-7 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Your Flashcard Sets
              </h3>
              <p className="text-xs text-slate-500">
                {flashcardSets.length} {flashcardSets.length === 1 ? 'set' : 'sets'} available
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateFlashcards}
            disabled={generating}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? (
              <>
                <Spinner size="sm" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Generate New Set</span>
              </>
            )}
          </button>
        </div>

        {/* Sets Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {flashcardSets.map((set) => {
            const cardCount = set.cards?.length || 0
            return (
              <div
                key={set._id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectSet(set)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleSelectSet(set)
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#faf8ff] via-white to-[#f4fdf8] p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500/25"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c3aed] via-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25 ring-4 ring-violet-100/80 transition-transform duration-200 group-hover:scale-105">
                      <Brain className="h-5 w-5" strokeWidth={2.1} />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteRequest(e, set)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 text-slate-400 shadow-2xs transition-all duration-150 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
                      aria-label="Delete flashcard set"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>

                  <div className="mt-4 space-y-1">
                    <h4 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
                      {set.documentId?.title || 'Flashcard set'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Created {moment(set.createdAt).fromNow()}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 border border-emerald-200/60">
                    {cardCount} {cardCount === 1 ? 'card' : 'cards'}
                  </span>
                  <span className="font-semibold text-violet-600 group-hover:translate-x-0.5 transition-transform">
                    Tap to review →
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <>
      <section
        aria-label="Flashcard sets manager"
        className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xs"
      >
        {selectedSet ? renderFlashcardView() : renderSetList()}
      </section>

      {/* Delete Confirmation Modal */}
      {/* <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => !deleting && setIsDeleteModalOpen(false)}
        title="Delete Flashcard Set?"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-600">
            Are you sure you want to delete this flashcard set? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setIsDeleteModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-2xs transition hover:bg-rose-700 disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal> */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => !deleting && setIsDeleteModalOpen(false)}
        title="Delete Flashcard Set?"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3.5 rounded-2xl border border-rose-200/70 bg-rose-50/60 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <Trash2 className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                {setToDelete?.documentId?.title || 'This flashcard set'}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                Are you sure you want to delete this flashcard set? This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setIsDeleteModalOpen(false)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:from-rose-700 hover:to-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" strokeWidth={2} />
              <span>{deleting ? 'Deleting...' : 'Delete Set'}</span>
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}

export default FlashcardManager