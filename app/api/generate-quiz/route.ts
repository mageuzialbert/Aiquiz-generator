import { questionSchema, questionsSchema } from "@/lib/schemas";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import * as libre from 'libreoffice-convert';
import { promisify } from 'util';

// Convert libreoffice-convert to use promises
const convertAsync = promisify(libre.convert);

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const settingsStr = formData.get('settings') as string;
    
    if (!file) {
      return new Response(JSON.stringify({
        status: 0,
        error: { message: "No file provided", code: "INVALID_FILE" }
      }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    // Parse settings
    let settings = {
      numQuestions: 4,
      difficulty: "medium",
      language: "en",
      questionType: "multichoice"
    };

    if (settingsStr) {
      try {
        const parsedSettings = JSON.parse(settingsStr);
        settings = { ...settings, ...parsedSettings };
      } catch (e) {
        return new Response(JSON.stringify({
          status: 0,
          error: { message: "Invalid settings format", code: "INVALID_SETTINGS" }
        }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // Validate settings
    if (settings.numQuestions < 1 || settings.numQuestions > 100) {
      return new Response(JSON.stringify({
        status: 0,
        error: { message: "Number of questions must be between 1 and 100", code: "INVALID_SETTINGS" }
      }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    // Get file extension and validate
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.split('.').pop();
    
    if (!fileExtension || !['pdf', 'ppt', 'pptx'].includes(fileExtension)) {
      return new Response(JSON.stringify({
        status: 0,
        error: { message: "Unsupported file type. Please upload PDF, PPT, or PPTX files only.", code: "INVALID_FILE_TYPE" }
      }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    let buffer: Buffer = Buffer.from(bytes);
    let mimeType = 'application/pdf';
    
    // Convert PPT/PPTX files to PDF before processing
    if (fileExtension === 'ppt' || fileExtension === 'pptx') {
      try {
        console.log(`Converting ${fileExtension.toUpperCase()} file to PDF...`);
        
        // Convert PPT/PPTX to PDF using LibreOffice
        const pdfBuffer = await convertAsync(buffer, fileExtension, undefined);
        
        // Update buffer and MIME type for PDF
        buffer = pdfBuffer;
        mimeType = 'application/pdf';
        
        console.log('PPT to PDF conversion successful');
      } catch (error) {
        console.error('PPT to PDF conversion error:', error);
        
        // Fallback: Try to process PPT directly without conversion
        console.log('LibreOffice conversion failed, trying direct processing...');
        
        // Keep original buffer and MIME type
        if (fileExtension === 'ppt') {
          mimeType = 'application/vnd.ms-powerpoint';
        } else if (fileExtension === 'pptx') {
          mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        }
        
        console.log('Using fallback: Direct PPT processing');
      }
    }
    
    // Convert file to base64
    const base64 = buffer.toString('base64');

    // Build system prompt based on question type
    let questionType = settings.questionType || 'multichoice';
    let systemPrompt = `You are a teacher. Your job is to take a document (PDF or PowerPoint presentation), and create ${settings.numQuestions} ${questionType} questions based on the content of the document.`;
    
    // Add difficulty instructions
    switch (settings.difficulty) {
      case "low":
        systemPrompt += ` Make the questions easy and straightforward.`;
        break;
      case "medium":
        systemPrompt += ` Make the questions moderately challenging.`;
        break;
      case "high":
        systemPrompt += ` Make the questions challenging and require deep understanding.`;
        break;
    }

    // Add language instruction
    if (settings.language !== "en") {
      systemPrompt += ` Generate questions in ${settings.language} language.`;
    }

    // Add question type specific instructions
    if (questionType === 'singlechoice') {
      systemPrompt += ` 

IMPORTANT REQUIREMENTS:
- Generate ONLY single choice questions with exactly 5 options each (A, B, C, D, E)
- Only ONE option should be correct
- All options should be roughly equal in length
- Each question should have exactly one correct answer
- Questions should test understanding of the document content
- Make sure all options are plausible but only one is actually right`;
    } else {
      systemPrompt += ` 

IMPORTANT REQUIREMENTS:
- Generate ONLY multiple choice questions with exactly 5 options each (A, B, C, D, E)
- Multiple options can be correct (not just one)
- All options should be roughly equal in length
- Each question should have at least one correct answer
- Questions should test understanding of the document content
- Make sure all options are plausible but only the correct ones are actually right`;
    }

    const result = await generateObject({
      model: google("gemini-1.5-pro-latest"),
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Create ${settings.numQuestions} ${questionType} questions based on this ${fileExtension === 'pdf' ? 'PDF document' : 'PowerPoint presentation'}.`,
            },
            {
              type: "file",
              data: base64,
              mimeType: mimeType,
            },
          ],
        },
      ],
      schema: questionsSchema,
    });

    // Return JSON response
    return new Response(JSON.stringify({
      status: 1,
      items: result.object,
      meta: {
        totalQuestions: result.object.length,
        processingTime: "completed",
        sourceDocument: file.name
      }
    }), { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({
      status: 0,
      error: { message: "Processing error", code: "PROCESSING_ERROR" }
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
