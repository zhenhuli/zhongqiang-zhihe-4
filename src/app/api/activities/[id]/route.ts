import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

type Params = {
  params: {
    id: string;
  };
};

export async function GET(request: Request, { params }: Params) {
  const activity = store.getActivityById(params.id);
  
  if (!activity) {
    return NextResponse.json(
      { error: '活动不存在' },
      { status: 404 }
    );
  }

  const registrations = store.getActivityRegistrationsByActivityId(params.id);
  const club = store.getClubById(activity.clubId);

  return NextResponse.json({
    activity,
    registrations,
    club,
    availableSpots: activity.maxParticipants - registrations.length
  });
}
