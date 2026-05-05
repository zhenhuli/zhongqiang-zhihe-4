export type Role = 'admin' | 'member';

export interface Club {
  id: string;
  name: string;
  description: string;
  recruitmentRequirements: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Member {
  id: string;
  clubId: string;
  userId: string;
  userName: string;
  role: Role;
  joinedAt: Date;
}

export interface Recruitment {
  id: string;
  clubId: string;
  title: string;
  content: string;
  requirements: string;
  deadline: Date;
  createdAt: Date;
}

export interface RecruitmentApplication {
  id: string;
  recruitmentId: string;
  clubId: string;
  userId: string;
  userName: string;
  studentId: string;
  phone: string;
  introduction: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedAt: Date;
  reviewedAt?: Date;
}

export interface Activity {
  id: string;
  clubId: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  location: string;
  maxParticipants: number;
  createdAt: Date;
}

export interface ActivityRegistration {
  id: string;
  activityId: string;
  userId: string;
  userName: string;
  phone: string;
  registeredAt: Date;
}
