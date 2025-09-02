import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 1,
    message: "AI Quiz Service is running",
    timestamp: new Date().toISOString()
  });
}

export async function POST() {
  return NextResponse.json({
    status: 1,
    message: "AI Quiz Service POST endpoint is working",
    timestamp: new Date().toISOString()
  });
}


