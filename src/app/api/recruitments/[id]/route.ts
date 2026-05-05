import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: Request, { params }: Params) {
  const recruitment = store.getRecruitmentById(params.id);
  
  if (!recruitment) {
    return NextResponse.json(
      { error: '招新公告不存在' },
      { status: 404 }
    );
  }

  const applications = store.getRecruitmentApplicationsByRecruitmentId(params.id);
  const club = store.getClubById(recruitment.clubId);

  return NextResponse.json({
    recruitment,
    applications,
    club
  });
}
