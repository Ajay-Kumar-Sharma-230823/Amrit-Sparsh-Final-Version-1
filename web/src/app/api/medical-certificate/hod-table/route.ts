import { NextResponse } from 'next/server';
import { HOD_TABLE } from '@/lib/hodTable';

export async function GET() {
  return NextResponse.json({ success: true, hodTable: HOD_TABLE });
}
