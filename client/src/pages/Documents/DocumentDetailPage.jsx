import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import documentService from '../../services/documentService.js'
import Spinner from '../../Components/common/Spinner.jsx'
import toast from 'react-hot-toast'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import PageHeader from '../../Components/common/PageHeader.jsx'
import Tabs from '../../Components/common/Tabs.jsx'
import ChatInterface from '../../Components/chat/ChatInterface.jsx'
import AiAction from '../../Components/ai/AiAction.jsx'
import Flashcard from '../../Components/flashcard/Flashcard.jsx'
import FlashcardManager from '../../Components/flashcard/FlashcardManager.jsx'
import QuizManager from '../../Components/quizzes/QuizManager.jsx'
import OfficeViewer from './OfficeViewer.jsx'


const DocumentDetailPage = () => {

  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('content');


  useEffect(() => {
    const fetchDocumentDetails = async () => {
      setLoading(true);
      try {
        const data = await documentService.getDocumentById(id);
        setDocument(data);

      } catch (error) {
        toast.error(error.message || "Failed to fetch document details");
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentDetails();
  }, [id]);


  // Helper function to get the full pdf url
  const getPdfUrl = () => {
    if (!document?.data?.filepath) {
      return null;
    }

    const filePath = document.data.filepath;
    
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }

    const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
    const fullUrl = `${baseUrl}/${filePath.startsWith('/') ? filePath.slice(1) : filePath}`;
    return fullUrl;
  };

const renderContent = () => {
    const doc = document?.data;

    if (!doc || !doc.filepath) {
      return (
        <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs">
          <p className="text-sm font-semibold text-slate-800">File not available</p>
          <p className="mt-1 text-xs text-slate-500">
            No attached file was found for this document.
          </p>
        </div>
      );
    }

    const fileUrl = getPdfUrl();
    const type = (doc.sourceType || 'pdf').toLowerCase(); // old documents have no sourceType

    let viewer;
    if (type === 'pdf') {
      viewer = (
        <iframe
          src={fileUrl}
          title={doc.title || doc.filename || 'PDF Document'}
          className="h-full w-full border-0"
        />
      );
    } else if (type === 'pptx' || type === 'docx') {
      viewer = (
        <div className="h-full w-full overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto h-full max-w-5xl">
            <OfficeViewer
              url={fileUrl}
              type={type}
              fallbackText={doc.extractedText}
            />
          </div>
        </div>
      );
    } else {
      viewer = (
        <div className="h-full w-full overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-2xs">
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-800">
              {doc.extractedText || 'No text available for this file.'}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* Top Document Header */}
        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#faf8ff] via-white to-[#f4fdf8] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex shrink-0 items-center rounded-lg border border-violet-200/80 bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-violet-700">
              {type}
            </span>
            <p
              className="truncate text-xs sm:text-sm font-semibold text-slate-800"
              title={doc.filename}
            >
              {doc.filename}
            </p>
          </div>

          {type === 'pdf' && fileUrl && (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-violet-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-[#7c3aed] shadow-2xs transition hover:bg-violet-50 hover:text-[#6d28d9]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open PDF in new tab</span>
            </a>
          )}
        </div>

        {/* Viewer Area */}
        <div className="min-h-0 flex-1 overflow-hidden bg-slate-50/70">
          {viewer}
        </div>
      </div>
    );
  };

  const renderChat = () => {
    return (
      <div className="bg-white border border-gray-300 rounded-lg h-full min-h-0 overflow-hidden p-4 flex">
        <ChatInterface />
      </div>
    );
  };

  const renderAIAction = () => {
    return (
      <AiAction />
    );
  };

  const renderFlashcardTab = () => {
    return (
      <FlashcardManager documentId={id} />
    );
  };

  const renderQuizTab = () => {
    return (
      <QuizManager documentId={id} />
    );
  };

  const tabs = [
    { label: 'Content', key: 'content', render: renderContent },
    { label: 'Chat', key: 'chat', render: renderChat },
    { label: 'AI Actions', key: 'ai-actions', render: renderAIAction },
    { label: 'Flashcards', key: 'flashcards', render: renderFlashcardTab },
    { label: 'Quiz', key: 'quiz', render: renderQuizTab },
  ];

  if (loading) {
    return <Spinner />;
  }

  if (!document) {
    return <p className="text-center text-slate-600">Document not found</p>;
  }

  const activeTabData = tabs.find(tab => tab.key === activeTab);

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden gap-4">
      <Link to='/documents' className="inline-flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-500 font-medium mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to Documents
      </Link>
      <PageHeader 
        title={document.data.title || "Document Details"} 
        description={document.data.description || "View document details and interact with the content."} 
      />
      <div className="flex-shrink-0">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
      <div className="mt-2 flex-1 min-h-0 overflow-hidden">
        {activeTabData && activeTabData.render()}
      </div>
    </div>
  );
}

export default DocumentDetailPage