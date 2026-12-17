import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Upload,
  Trash2,
  FileText,
  X,
  Search,
  Eye,
  Sparkles,
  MoreVertical,
  Calendar,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

import documentService from '../../services/documentService';
import Spinner from '../../Components/common/Spinner';
import Button from '../../Components/common/Button';
import FileTypeIcon, { resolveFileType } from '../../Components/documents/FileTypeIcon';

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'pptx', 'txt', 'md'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB, same as the backend limit
const MAX_FILES = 10;
const SEARCH_DEBOUNCE_MS = 500;

function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDateLabel(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const DocumentListPage = () => {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & filter state (500ms debounce on searchQuery)
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [openMenuDocId, setOpenMenuDocId] = useState(null);

  // State for upload modal
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // State for delete confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  const fetchDocuments = async (silent = false) => {
    try {
      const data = await documentService.getDocuments();
      setDocuments(Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching documents:', error);
      if (!silent) toast.error(error.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Debounce search input by 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close row action menus when clicking outside
  useEffect(() => {
    if (!openMenuDocId) return;
    const handleOutsideClick = () => setOpenMenuDocId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuDocId]);

  // While any document is still processing, refresh the list every 3 seconds
  useEffect(() => {
    const hasProcessing =
      Array.isArray(documents) && documents.some((d) => d.status === 'processing');
    if (!hasProcessing) return;

    const timer = setInterval(() => fetchDocuments(true), 3000);
    return () => clearInterval(timer);
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return (Array.isArray(documents) ? documents : []).filter((doc) => {
      const ext = resolveFileType(doc);
      const matchesType = selectedType === 'all' || ext === selectedType;
      const matchesQuery =
        !q ||
        (doc.title && doc.title.toLowerCase().includes(q)) ||
        (doc.fileName && doc.fileName.toLowerCase().includes(q)) ||
        (doc.description && doc.description.toLowerCase().includes(q)) ||
        ext.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [documents, debouncedSearch, selectedType]);

  const handleClearSearch = () => {
    setSearchQuery('');
    setDebouncedSearch('');
  };

  // Validate and store the chosen files
  const selectFiles = (fileList) => {
    const picked = Array.from(fileList || []);
    if (!picked.length) return;

    const valid = [];
    for (const file of picked) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        toast.error(`${file.name}: unsupported file type`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: larger than 10 MB`);
        continue;
      }
      valid.push(file);
    }

    if (!valid.length) return;

    if (valid.length > MAX_FILES) {
      toast.error(`You can upload up to ${MAX_FILES} files at once`);
    }

    const limited = valid.slice(0, MAX_FILES);
    setUploadFiles(limited);
    // The title field is only used for a single file
    setUploadTitle(limited.length === 1 ? limited[0].name.replace(/\.[^/.]+$/, '') : '');
  };

  const handleFileChange = (e) => {
    selectFiles(e.target.files);
    e.target.value = ''; // Lets the user pick the same file again
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    selectFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const closeUploadModal = () => {
    setIsUploadModalOpen(false);
    setUploadFiles([]);
    setUploadTitle('');
    setDragActive(false);
  };

  const singleFile = uploadFiles.length === 1;
  const canSubmit =
    uploadFiles.length > 0 && (!singleFile || uploadTitle.trim().length > 0);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!uploadFiles.length) {
      toast.error('Please choose at least one file');
      return;
    }
    if (singleFile && !uploadTitle.trim()) {
      toast.error('Please provide a title');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    uploadFiles.forEach((file) => formData.append('files', file)); // Field name must be "files"
    if (singleFile) formData.append('title', uploadTitle.trim());

    try {
      await documentService.uploadDocument(formData);
      toast.success(
        uploadFiles.length > 1
          ? `${uploadFiles.length} documents uploaded`
          : 'Document uploaded successfully'
      );
      closeUploadModal();
      setLoading(true);
      fetchDocuments();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error(error.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteRequest = (doc, e) => {
    if (e) e.stopPropagation();
    setOpenMenuDocId(null);
    setSelectedDoc(doc);
    setIsDeleteModalOpen(true);
  };

  const handleComfirmDelete = async () => {
    if (!selectedDoc) return;
    setDeleting(true);
    try {
      await documentService.deleteDocument(selectedDoc._id);
      toast.success(`Document "${selectedDoc.title}" deleted successfully`);
      setIsDeleteModalOpen(false);
      setSelectedDoc(null);
      setDocuments((prev) => prev.filter((doc) => doc._id !== selectedDoc._id));
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error(error.message || 'Failed to delete document');
    } finally {
      setDeleting(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      );
    }

    const allDocs = Array.isArray(documents) ? documents : [];

    if (allDocs.length === 0) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="max-w-md space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">No documents yet</h3>
            <p className="text-sm text-slate-600">
              Upload your first document to start generating flashcards and quizzes.
            </p>
            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              <span>Upload Document</span>
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredDocuments.map((doc) => {
          const ext = resolveFileType(doc);
          const dateLabel = formatDateLabel(doc.createdAt || doc.updatedAt || doc.lastAccessed);
          const sizeLabel = formatFileSize(doc.fileSize ?? doc.size);
          const metaParts = [dateLabel, sizeLabel].filter(Boolean);

          return (
            <div
              key={doc._id}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
            >
              <div>
                {/* Top row: File icon + three-dot menu */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <FileTypeIcon type={ext} size="md" />
                    {doc.status === 'processing' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Processing
                      </span>
                    )}
                  </div>

                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuDocId((prev) => (prev === doc._id ? null : doc._id))
                      }
                      aria-label={`More options for ${doc.title || 'document'}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {openMenuDocId === doc._id && (
                      <div className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteRequest(doc, e)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & real metadata */}
                <h3 className="mt-4 line-clamp-1 text-base font-bold text-slate-900">
                  {doc.title || doc.fileName || 'Untitled Document'}
                </h3>

                {metaParts.length > 0 && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{metaParts.join(' • ')}</span>
                  </p>
                )}

                {doc.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {doc.description}
                  </p>
                )}
              </div>

              {/* Card footer actions: View | Study */}
              <div className="mt-5 flex items-center gap-2 pt-1">
                <Link
                  to={`/documents/${doc._id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-50/90 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View</span>
                </Link>

                <button
                  type="button"
                  onClick={() => navigate(`/flashcards?documentId=${doc._id}`)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-50/90 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Study</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Dashed "Upload More Documents" tile */}
        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="flex min-h-[215px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300/80 bg-violet-50/40 p-6 text-center transition hover:border-violet-400 hover:bg-violet-50/80"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-slate-900">Upload More Documents</p>
          <p className="mt-1 text-xs text-slate-500">
            Add PDF, Word, PowerPoint or text files
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2 text-xs font-semibold text-white shadow-xs">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Document</span>
          </span>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
        {/* Page Heading + Primary Violet Upload CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Documents
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and organize your learning materials.
            </p>
          </div>

          {Array.isArray(documents) && documents.length > 0 && (
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6d28d9]"
            >
              <Upload className="h-4 w-4" />
              <span>Upload New Document</span>
            </button>
          )}
        </div>

        {/* Search & Type Filter Bar */}
        {Array.isArray(documents) && documents.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                aria-label="Search documents"
                className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 shadow-2xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear document search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              aria-label="Filter documents by type"
              className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-2xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            >
              <option value="all">All Documents</option>
              <option value="pdf">PDF</option>
              <option value="docx">DOCX</option>
              <option value="pptx">PPTX</option>
              <option value="txt">TXT</option>
              <option value="md">MD</option>
            </select>
          </div>
        )}

        {/* Documents Grid or Empty State */}
        {renderContent()}

        {/* Upload Modal */}
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <button
                type="button"
                onClick={closeUploadModal}
                className="absolute right-4 top-4 rounded-full p-2 hover:bg-slate-100"
                aria-label="Close upload modal"
              >
                <X strokeWidth={2} className="h-5 w-5" />
              </button>

              <div className="mb-4 space-y-1">
                <h2 className="text-xl font-semibold text-slate-900">Upload New Documents</h2>
                <p className="text-sm text-slate-600">
                  Add PDF, Word, PowerPoint or text files (up to {MAX_FILES} files, 10 MB each).
                </p>
              </div>

              <form onSubmit={handleUpload} className="space-y-5">
                {singleFile && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-800">
                      Document Title
                    </label>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                      placeholder="Enter document title"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-800">Upload files</label>
                  <div
                    className={`rounded-xl border-2 border-dashed p-6 text-center transition ${
                      dragActive
                        ? 'border-violet-500 bg-violet-50/60'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="flex flex-col items-center gap-2 text-slate-600">
                      <Upload className="h-6 w-6 text-violet-600" />
                      <p className="text-sm">Drag & drop your files here, or</p>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#7c3aed] px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6d28d9]">
                        <Upload className="h-4 w-4" />
                        <span>Browse files</span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.docx,.pptx,.txt,.md"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>

                      {uploadFiles.length > 0 && (
                        <ul className="mt-2 max-h-32 w-full space-y-1 overflow-y-auto text-left text-xs text-slate-600">
                          {uploadFiles.map((f) => (
                            <li key={f.name + f.size} className="flex justify-between gap-2">
                              <span className="truncate">{f.name}</span>
                              <span className="shrink-0 text-slate-400">
                                {(f.size / (1024 * 1024)).toFixed(2)} MB
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeUploadModal}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={uploading || !canSubmit}
                    className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white"
                  >
                    {uploading
                      ? 'Uploading...'
                      : uploadFiles.length > 1
                      ? `Upload ${uploadFiles.length} files`
                      : 'Upload'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="absolute right-4 top-4 rounded-full p-2 hover:bg-slate-100"
                aria-label="Close delete modal"
              >
                <X strokeWidth={2} className="h-5 w-5" />
              </button>

              <div className="mb-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5 text-red-500" />
                  <h2 className="text-xl font-semibold text-slate-900">Delete document</h2>
                </div>
                <p className="text-sm text-slate-600">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-slate-900">"{selectedDoc?.title}"</span>? This
                  action cannot be undone.
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleComfirmDelete}
                  disabled={deleting}
                  className="bg-red-500 text-white hover:bg-red-400 focus:ring-red-500/50"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentListPage;