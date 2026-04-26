import { Timestamp } from 'firebase/firestore';

export interface Homestay {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUrl?: string;
  menu?: string;
  hostId: string;
  phone?: string;
  location?: string;
  updatedAt?: Timestamp;
}

export interface Inquiry {
  id: string;
  homestayId: string;
  name: string;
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
