import React, { useState, useEffect, useRef } from 'react'
import { Send, MessageSquare, Sparkles, Loader2, ThumbsUp, ThumbsDown, Check } from 'lucide-react'
import { useParams } from 'react-router-dom'
import aiService from '../../services/aiService.js'
import { useAuth } from '../../context/AuthContext'
import Spinner from '../common/Spinner'
import MarkdownRenderer from '../common/MarkdownRenderer.jsx'

function formatDayStamp(dateValue) {
    if (!dateValue) return 'Today'
    const d = new Date(dateValue)
    if (Number.isNaN(d.getTime())) return 'Today'

    const now = new Date()
    const isToday =
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()

    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return isToday ? `Today ${timeStr}` : `${d.toLocaleDateString()} ${timeStr}`
}

const ChatInterface = () => {
    const { id: documentId } = useParams()
    const { user } = useAuth()
    const [history, setHistory] = useState([])
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const [feedbackByIndex, setFeedbackByIndex] = useState({})
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        const fetchChatHistory = async () => {
            try {
                setInitialLoading(true)
                const response = await aiService.getChatHistory(documentId)
                setHistory(response.data || [])
            } catch (error) {
                if (error?.status === 404) {
                    setHistory([])
                } else {
                    console.error('Error fetching chat history:', error)
                }
            } finally {
                setInitialLoading(false)
            }
        }

        fetchChatHistory()
    }, [documentId])

    useEffect(() => {
        scrollToBottom()
    }, [history, loading])

    const handleSendMessage = async (e) => {
        e.preventDefault()
        if (!message.trim() || loading) return

        const userMessage = {
            role: 'user',
            content: message.trim(),
            timestamp: new Date(),
        }

        setHistory((prev) => [...prev, userMessage])
        setMessage('')
        setLoading(true)

        try {
            const response = await aiService.chat(documentId, userMessage.content)
            const assistantMessage = {
                role: 'assistant',
                content: response.data.answer,
                timestamp: new Date(),
                relativeChunks: response.data.relativeChunks,
            }
            setHistory((prev) => [...prev, assistantMessage])
        } catch (error) {
            console.error('Error sending message:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleFeedback = (index, vote) => {
        setFeedbackByIndex((prev) => ({
            ...prev,
            [index]: prev[index] === vote ? null : vote,
        }))
    }

    const renderMessage = (msg, index) => {
        const isUser = msg.role === 'user'
        const currentVote = feedbackByIndex[index] || null

        if (isUser) {
            return (
                <div key={index} className="flex flex-col items-end">
                    <div className="flex max-w-lg items-end gap-2">
                        <span
                            className="mb-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-2xs"
                            aria-hidden="true"
                        >
                            <Check className="h-3.5 w-3.5" />
                        </span>
                        <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-sm leading-relaxed text-slate-800 shadow-xs">
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                    </div>
                    {user?.username && (
                        <span className="mt-1 mr-1 text-[11px] font-medium text-slate-400">
                            {user.username}
                        </span>
                    )}
                </div>
            )
        }

        return (
            <div key={index} className="flex flex-col items-start">
                <div className="flex max-w-2xl items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xs">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1 rounded-2xl border border-amber-100/90 bg-[#fff8f1] px-4 py-3.5 text-sm leading-relaxed text-slate-800 shadow-2xs">
                        <MarkdownRenderer content={msg.content} />
                    </div>
                </div>

                {/* Subtle feedback action buttons */}
                <div className="mt-1.5 ml-11 flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleFeedback(index, 'up')}
                        aria-label="Helpful response"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                            currentVote === 'up'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                                : 'border-slate-200/80 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                        }`}
                    >
                        <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleFeedback(index, 'down')}
                        aria-label="Not helpful response"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                            currentVote === 'down'
                                ? 'border-rose-200 bg-rose-50 text-rose-600'
                                : 'border-slate-200/80 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                        }`}
                    >
                        <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        )
    }

    if (initialLoading) {
        return (
            <div className="flex h-[70vh] max-h-[70vh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fafafa] shadow-xs">
                <div className="flex flex-1 items-center justify-center overflow-y-auto p-6 text-slate-500">
                    <div className="flex items-center gap-3 text-sm">
                        <MessageSquare className="h-4 w-4 text-slate-400" strokeWidth={2} />
                        <span>Loading chat history...</span>
                    </div>
                </div>
                <div className="flex justify-center border-t border-slate-200/70 bg-white p-4">
                    <Spinner />
                </div>
            </div>
        )
    }

    const headerTimestamp =
        history.length > 0 ? formatDayStamp(history[0]?.timestamp) : 'Today'

    return (
        <div className="flex h-[70vh] max-h-[70vh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-[#fafafa] shadow-xs">
            {/* Messages area */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6">
                <div className="text-center">
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-400 border border-slate-200/70">
                        {headerTimestamp}
                    </span>
                </div>

                {history.length === 0 ? (
                    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200/70 bg-white p-6 text-center shadow-2xs">
                        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-semibold text-slate-800">
                            No messages yet. Start the conversation!
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Ask anything about this document to get clear explanations and summaries.
                        </p>
                    </div>
                ) : (
                    history.map(renderMessage)
                )}

                {loading && (
                    <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xs">
                            <Sparkles className="h-4 w-4" />
                        </div>
                        <div className="inline-flex items-center gap-2.5 rounded-2xl border border-amber-100/90 bg-[#fff8f1] px-4 py-3 text-xs font-medium text-slate-600 shadow-2xs">
                            <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                            <span>Thinking...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Bottom input composer (no recording button) */}
            <form
                onSubmit={handleSendMessage}
                className="border-t border-slate-200/70 bg-white px-3 py-3 sm:px-5"
            >
                <div className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/70 py-1.5 pl-4 pr-1.5 shadow-2xs transition focus-within:border-amber-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/15">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Ask anything about this document..."
                        aria-label="Ask anything about this document"
                        disabled={loading}
                        className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                    />
                    <button
                        type="submit"
                        disabled={loading || !message.trim()}
                        aria-label="Send message"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm transition hover:from-amber-600 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default ChatInterface