import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const clubs = store.getClubs();
  return NextResponse.json(clubs);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, recruitmentRequirements } = body;

    if (!name || !description) {
      return NextResponse.json(
        { error: '社团名称和描述不能为空' },
        { status: 400 }
      );
    }

    const club = store.createClub({
      name,
      description,
      recruitmentRequirements: recruitmentRequirements || ''
    });

    return NextResponse.json(club, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '创建社团失败' },
      { status: 500 }
    );
  }
}
