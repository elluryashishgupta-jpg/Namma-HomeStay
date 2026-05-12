import { Timestamp } from 'firebase/firestore';

export interface Homestay {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUrl?: string;
  roomImageUrl?: string;
  toiletImageUrl?: string;
  farmImageUrl?: string;
  todayMenu?: string;
  secretSpots?: string;
  hostId: string;
  phone?: string;
  location?: string;
  isVerified?: boolean;
  verificationChecklist?: {
    cleanliness: boolean;
    basicAmenities: boolean;
    hospitality: boolean;
  };
  updatedAt?: Timestamp;
}

export interface Inquiry {
  id: string;
  homestayId: string;
  name: string;
  phone?: string;
  message: string;
  createdAt: Timestamp;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}
