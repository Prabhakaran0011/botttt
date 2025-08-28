from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from ..models.schemas import PDFUploadResponse, ErrorResponse
from ..services.pdf_service import PDFService
from ..services.chatbot_service import chatbot_service

router = APIRouter(prefix="/documents", tags=["documents"])

@router.post("/upload", response_model=PDFUploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """Upload a PDF file and add it to the knowledge base"""
    try:
        pdf_service = PDFService()
        
        # Save uploaded file
        file_path, file_id = await pdf_service.save_uploaded_file(file)
        
        try:
            # Extract text from PDF
            text, page_count = pdf_service.extract_text_from_pdf(file_path)
            
            # Chunk the text
            chunks = pdf_service.chunk_text(text)
            
            if not chunks:
                raise HTTPException(status_code=400, detail="No text chunks could be created from the PDF")
            
            # Add to knowledge base
            chunks_added = await chatbot_service.add_document_to_knowledge_base(
                texts=chunks,
                file_id=file_id,
                filename=file.filename
            )
            
            return PDFUploadResponse(
                filename=file.filename,
                file_id=file_id,
                pages_processed=page_count,
                chunks_created=chunks_added,
                message=f"Successfully processed {file.filename} with {page_count} pages and {chunks_added} text chunks"
            )
            
        except Exception as e:
            # Clean up file if processing failed
            pdf_service.delete_file(file_path)
            raise e
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")

@router.delete("/remove/{file_id}", response_model=dict)
async def remove_document(file_id: str):
    """Remove a document from the knowledge base"""
    try:
        success = chatbot_service.remove_document_from_knowledge_base(file_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Document not found in knowledge base")
        
        return {"message": f"Document {file_id} removed successfully from knowledge base"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats", response_model=dict)
async def get_document_stats():
    """Get statistics about uploaded documents"""
    try:
        stats = chatbot_service.get_knowledge_base_stats()
        return stats
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/clear", response_model=dict)
async def clear_knowledge_base():
    """Clear all documents from the knowledge base (use with caution)"""
    try:
        success = chatbot_service.vector_service.clear_collection()
        
        if success:
            return {"message": "Knowledge base cleared successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to clear knowledge base")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))