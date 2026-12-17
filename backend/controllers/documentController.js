import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import { extractText, getFileType, SUPPORTED_TYPES } from '../utils/fileParser.js';
import { chunkText } from '../utils/textChunker.js';   // use '../utils/textChunks.js' if that is your real file name

import fs from 'fs/promises';
import mongoose from 'mongoose';
import cloudinary from '../config/cloudinary.js'

// @desc    Upload one or more documents (pdf, docx, pptx, txt, md)
// @route   POST /api/documents/upload     (form field name: "files")
// @access  Private
export const uploadDocuments = async (req, res, next) => {
    try {
        const files = req.files || [];
        if (!files.length) {
            return res.status(400).json({ success: false, error: 'No files uploaded', statusCode: 400 });
        }

        // const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 8000}`;
        const { title } = req.body;   // optional, only used when a single file is uploaded
        const created = [];

        for (const file of files) {
            const fileType = getFileType(file.originalname);

            if (!SUPPORTED_TYPES.includes(fileType)) {
                await fs.unlink(file.path).catch(() => {});
                continue;
            }

            const fileTitle =
                files.length === 1 && title
                    ? title
                    : file.originalname.replace(/\.[^.]+$/, '');   // name without extension

            // const document = await Document.create({
            //     userId: req.user._id,
            //     title: fileTitle,
            //     sourceType: fileType === 'md' ? 'txt' : fileType,
            //     filename: file.originalname,
            //     filepath: `${baseUrl}/uploads/documents/${file.filename}`,
            //     diskPath: file.path,
            //     filesize: file.size,
            //     status: 'processing',
            // });

            // upload to Cloudinary
                const result = await cloudinary.uploader.upload(file.path, {
                    resource_type: 'raw',
                    folder: 'studymate/documents',
                    public_id: file.filename,
                });

                const document = await Document.create({
                    userId: req.user._id,
                    title: fileTitle,
                    sourceType: fileType === 'md' ? 'txt' : fileType,
                    filename: file.originalname,
                    filepath: result.secure_url,
                    publicId: result.public_id,
                    filesize: file.size,
                    status: 'processing',
                });

            // process in the background, so the response is not blocked
            processFile(document._id, file.path, fileType).catch((err) =>
                console.error('Error processing file:', err)
            );

            created.push(document);
        }

        if (!created.length) {
            return res.status(400).json({
                success: false,
                error: `Unsupported file type. Allowed: ${SUPPORTED_TYPES.join(', ')}`,
                statusCode: 400,
            });
        }

        res.status(201).json({
            success: true,
            count: created.length,
            data: created,
            message: `${created.length} file(s) uploaded and being processed`,
        });
    } catch (error) {
        // clean up uploaded files in case of error
        for (const file of req.files || []) {
            await fs.unlink(file.path).catch(() => {});
        }
        next(error);
    }
};

// helper: extract text -> chunk -> save
const processFile = async (documentId, filePath, fileType) => {
    try {
        const { text } = await extractText(filePath, fileType);

        if (!text || text.trim().length < 50) {
            throw new Error('No readable text found in this file (scanned PDFs and images are not supported).');
        }

        // 250 words per chunk, 40 words overlap
        const chunks = chunkText(text, 250, 40);

        await Document.findByIdAndUpdate(documentId, {
            extractedText: text,
            chunks,
            status: 'ready',
            $unset: { error: 1 },
        });

        console.log(`Document ${documentId} processed successfully.`);
    } catch (error) {
        console.error(`Error processing document ${documentId}:`, error);
        await Document.findByIdAndUpdate(documentId, {
            status: 'failed',
            error: error.message,
        });
    } finally {
        await fs.unlink(filePath).catch(() => {});
    }
};

// @desc    Get all documents for the user
// @route   GET /api/documents
// @access  Private
export const getDocuments = async (req, res, next) => {
    try {
        const documents = await Document.aggregate([
            { $match: { userId: new mongoose.Types.ObjectId(req.user._id) } },
            { $lookup: { from: 'flashcards', localField: '_id', foreignField: 'documentId', as: 'flashcardSets' } },
            { $lookup: { from: 'quizzes', localField: '_id', foreignField: 'documentId', as: 'quizzes' } },
            { $addFields: {
                flashcardCount: { $size: '$flashcardSets' },
                quizCount: { $size: '$quizzes' },
            } },
            { $project: { extractedText: 0, chunks: 0, flashcardSets: 0, quizzes: 0, diskPath: 0 } },
            { $sort: { uploadDate: -1 } },
        ]);

        res.status(200).json({ success: true, count: documents.length, data: documents });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single document by ID
// @route   GET /api/documents/:id
// @access  Private
export const getDocument = async (req, res, next) => {
    try {
        const document = await Document.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { lastAccessed: Date.now() },
            { new: true }
        );

        if (!document) {
            return res.status(404).json({ success: false, error: 'Document not found', statusCode: 404 });
        }

        const [flashcardCount, quizCount] = await Promise.all([
            Flashcard.countDocuments({ documentId: document._id, userId: req.user._id }),
            Quiz.countDocuments({ documentId: document._id, userId: req.user._id }),
        ]);

        const documentData = document.toObject();
        delete documentData.diskPath;   // don't expose server paths
        documentData.flashcardCount = flashcardCount;
        documentData.quizCount = quizCount;

        res.status(200).json({ success: true, data: documentData });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete document by ID
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({ _id: req.params.id, userId: req.user._id });

        if (!document) {
            return res.status(404).json({ success: false, error: 'Document not found', statusCode: 404 });
        }

        // delete the file from disk (old documents have no diskPath, so they are skipped)
        // if (document.diskPath) await fs.unlink(document.diskPath).catch(() => {});

        // delete the file from Cloudinary
        if (document.publicId) {
            await cloudinary.uploader.destroy(document.publicId, { resource_type: 'raw' });
        }

        // delete everything that belongs to this document
        await Promise.all([
            Flashcard.deleteMany({ documentId: document._id, userId: req.user._id }),
            Quiz.deleteMany({ documentId: document._id, userId: req.user._id }),
        ]);

        await document.deleteOne();

        res.status(200).json({ success: true, message: 'Document deleted successfully' });
    } catch (error) {
        next(error);
    }
};

