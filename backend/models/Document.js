import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    sourceType: {                       // NEW (default keeps old PDFs valid)
        type: String,
        enum: ['pdf', 'docx', 'pptx', 'txt'],
        default: 'pdf'
    },
    filename: {
        type: String,
        required: true,
    },
    filepath: {                         // public URL, used by the frontend
        type: String,
        required: true,
    },
    diskPath: String,                   // NEW: real path on disk, used for deleting the file
    publicId: String,                   // Cloudinary id, used for deleting the file
    filesize: {
        type: Number,
        required: true,
    },
    extractedText: {
        type: String,
        default: ''
    },
    chunks: [{
        content: {
            type: String,
            required: true
        },
        pageNumber: {
            type: Number,
            default: 0
        },
        chunkIndex: {
            type: Number,
            required: true
        }
    }],
    uploadDate: {
        type: Date,
        default: Date.now
    },
    lastAccessed: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['processing', 'ready', 'failed'],
        default: 'processing'
    },
    error: String                       // NEW: why processing failed
}, {
    timestamps: true
});

documentSchema.index({ userId: 1, uploadDate: -1 });
const Document = mongoose.model('Document', documentSchema);
export default Document;