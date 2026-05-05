import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: Request, { params }: Params) {
  const application = store.getRecruitmentApplicationById(params.id);
  
  if (!application) {
    return NextResponse.json(
      { error: '申请不存在' },
      { status: 404 }
    );
  }

  return NextResponse.json(application);
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const body = await request.json();
    const { status } = body;

    if (status !== 'approved' && status !== 'rejected') {
      return NextResponse.json(
        { error: '状态必须是 approved 或 rejected' },
        { status: 400 }
      );
    }

    const updatedApplication = store.reviewRecruitmentApplication(params.id, status);

    if (!updatedApplication) {
      return NextResponse.json(
        { error: '申请不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedApplication);
  } catch (error) {
    return NextResponse.json(
      { error: '审核申请失败' },
      { status: 500 }
    );
  }
}
