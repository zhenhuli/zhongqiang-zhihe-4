import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clubId = searchParams.get('clubId');
  const recruitmentId = searchParams.get('recruitmentId');

  let applications;
  if (clubId) {
    applications = store.getRecruitmentApplicationsByClubId(clubId);
  } else if (recruitmentId) {
    applications = store.getRecruitmentApplicationsByRecruitmentId(recruitmentId);
  } else {
    applications = store.getRecruitmentApplications();
  }

  return NextResponse.json(applications);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { recruitmentId, clubId, userId, userName, studentId, phone, introduction } = body;

    if (!recruitmentId || !clubId || !userId || !userName) {
      return NextResponse.json(
        { error: '招新ID、社团ID、用户ID和用户名不能为空' },
        { status: 400 }
      );
    }

    const recruitment = store.getRecruitmentById(recruitmentId);
    if (!recruitment) {
      return NextResponse.json(
        { error: '招新公告不存在' },
        { status: 404 }
      );
    }

    const application = store.createRecruitmentApplication({
      recruitmentId,
      clubId,
      userId,
      userName,
      studentId: studentId || '',
      phone: phone || '',
      introduction: introduction || ''
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '提交申请失败' },
      { status: 500 }
    );
  }
}
