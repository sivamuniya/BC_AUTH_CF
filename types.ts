export enum UserRole {
  ADMIN = 'ADMIN',
  MANUFACTURER = 'MANUFACTURER',
  QUALITY_INSPECTOR = 'QUALITY_INSPECTOR',
  DISTRIBUTOR = 'DISTRIBUTOR',
  RETAILER = 'RETAILER',
  CUSTOMER = 'CUSTOMER',
}

export enum ProductStatus {
  CREATED = 'CREATED',
  QUALITY_PASSED = 'QUALITY_PASSED',
  QUALITY_REJECTED = 'QUALITY_REJECTED',
  IN_DISTRIBUTION = 'IN_DISTRIBUTION',
  IN_RETAIL = 'IN_RETAIL',
  SOLD = 'SOLD',
  BLOCKED = 'BLOCKED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Product {
  id: string; // UUID
  name: string;
  sku: string;
  batchNumber: string;
  manufactureDate: string;
  category: string;
  currentStatus: ProductStatus;
  currentOwnerRole: UserRole;
  qrCodeUrl: string; // Generated URL
  history: string[]; // Array of Transaction IDs
}

export interface BlockchainTransaction {
  id: string;
  timestamp: number;
  productId: string;
  action: string;
  fromRole: UserRole | 'SYSTEM';
  toRole: UserRole | 'SYSTEM' | 'END_USER';
  previousHash: string;
  hash: string;
  metadata?: Record<string, any>;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}