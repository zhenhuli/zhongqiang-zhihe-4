import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const recruitments = store.getRecruitments();
  return NextResponse.json(recruitments);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clubId, title, content, requirements, deadline } = body;

    if (!clubId || !title || !content) {
      return NextResponse.json(
        { error: '社团ID、标题和内容不能为空' },
        { status: 400 }
      );
    }

    const club = store.getClubById(clubId);
    if (!club) {
      return NextResponse.json(
        { error: '社团不存在' },
        { status: 404 }
      );
    }

    const recruitment = store.createRecruitment({
      clubId,
      title,
      content,
      requirements: requirements || '',
      deadline: new Date(deadline)
    });

    return NextResponse.json(recruitment, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '发布招新公告失败' },
      { status: 500 }
    );
  }
}
