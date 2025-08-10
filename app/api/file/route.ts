import { FileProcessor } from "@/app/types";
import { NextResponse } from "next/server";
import { preProcess } from "./document-process";
import { setFileSession } from "../session/file";

const FILE_SESSION_TTL = 60 * 60 * 1000 // 1 hour

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const processor = formData.get('processor') as FileProcessor;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    if (!processor) {
      return NextResponse.json({ error: 'No processor specified' }, { status: 400 });
    }
    
    const processResults = await preProcess({ files: [file], processor });
    const fileSessionId = crypto.randomUUID();
    await setFileSession(fileSessionId, processResults[0], FILE_SESSION_TTL);
    
    return NextResponse.json({
      success: true,
      fileSessionId
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process file' }, 
      { status: 500 }
    );
  }
}