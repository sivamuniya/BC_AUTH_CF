import { Product, ProductStatus, BlockchainTransaction, UserRole } from '../types';

// Simple non-secure hash for MVP simulation to avoid async complexity of SubtleCrypto in synchronous mock flow
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
};

const STORAGE_KEY_CHAIN = 'chainguard_chain';
const STORAGE_KEY_PRODUCTS = 'chainguard_products';

// Helper to get local storage data
const getChain = (): BlockchainTransaction[] => {
  const data = localStorage.getItem(STORAGE_KEY_CHAIN);
  return data ? JSON.parse(data) : [];
};

const getProducts = (): Product[] => {
  const data = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  return data ? JSON.parse(data) : [];
};

const saveChain = (chain: BlockchainTransaction[]) => {
  localStorage.setItem(STORAGE_KEY_CHAIN, JSON.stringify(chain));
};

const saveProducts = (products: Product[]) => {
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
};

// Core Blockchain Function
export const recordTransaction = (
  productId: string,
  action: string,
  fromRole: UserRole | 'SYSTEM',
  toRole: UserRole | 'SYSTEM' | 'END_USER',
  metadata: Record<string, any> = {}
): BlockchainTransaction => {
  const chain = getChain();
  const lastBlock = chain.length > 0 ? chain[chain.length - 1] : null;
  const previousHash = lastBlock ? lastBlock.hash : '0000000000000000'; // Genesis hash

  const timestamp = Date.now();
  const txData = `${previousHash}-${productId}-${action}-${timestamp}-${JSON.stringify(metadata)}`;
  const hash = simpleHash(txData);

  const newTx: BlockchainTransaction = {
    id: `tx-${Math.random().toString(36).substr(2, 9)}`,
    timestamp,
    productId,
    action,
    fromRole,
    toRole,
    previousHash,
    hash,
    metadata,
  };

  chain.push(newTx);
  saveChain(chain);
  return newTx;
};

// Product Actions
export const createProduct = (
  productData: Omit<Product, 'id' | 'currentStatus' | 'currentOwnerRole' | 'qrCodeUrl' | 'history'>
): Product => {
  const products = getProducts();
  const newId = crypto.randomUUID();
  
  // Create QR URL (pointing to the verify route of this app)
  // In a real app, this would be the actual deployed domain
  const verifyUrl = `${window.location.origin}/#/verify/${newId}`;

  const newProduct: Product = {
    ...productData,
    id: newId,
    currentStatus: ProductStatus.CREATED,
    currentOwnerRole: UserRole.MANUFACTURER,
    qrCodeUrl: verifyUrl,
    history: [],
  };

  // Record on Blockchain
  const tx = recordTransaction(newId, 'PRODUCT_CREATION', 'SYSTEM', UserRole.MANUFACTURER, {
    note: 'Initial manufacturing',
  });
  
  newProduct.history.push(tx.id);
  
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
};

export const updateProductStatus = (
  productId: string,
  newStatus: ProductStatus,
  action: string,
  fromRole: UserRole,
  toRole: UserRole | 'END_USER',
  metadata?: any
) => {
  const products = getProducts();
  const productIndex = products.findIndex((p) => p.id === productId);

  if (productIndex === -1) throw new Error('Product not found');

  const product = products[productIndex];
  
  // Record on Blockchain
  const tx = recordTransaction(productId, action, fromRole, toRole, metadata);

  // Update DB
  product.currentStatus = newStatus;
  // If moving to a specific role (not end user/sold), update owner
  if (toRole !== 'END_USER') {
      product.currentOwnerRole = toRole as UserRole;
  }
  product.history.push(tx.id);

  products[productIndex] = product;
  saveProducts(products);
};

export const getProductById = (id: string): Product | undefined => {
  return getProducts().find((p) => p.id === id);
};

export const getProductHistory = (productId: string): BlockchainTransaction[] => {
  const chain = getChain();
  return chain.filter((tx) => tx.productId === productId);
};

export const getAllProducts = (): Product[] => {
  return getProducts();
};

export const initializeMockData = () => {
  if (!localStorage.getItem(STORAGE_KEY_PRODUCTS)) {
    console.log("Seeding Database...");
    // Seed logic could go here, but starting empty is fine for MVP
    localStorage.setItem(STORAGE_KEY_CHAIN, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify([]));
  }
};