export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image_url: string;
    quantity: number; // Legacy field for backward compatibility
    initial_stock?: number;
    current_stock?: number;
    sold_quantity?: number;
    stock_status: 'IN_STOCK' | 'OUT_OF_STOCK';
    last_updated?: string;
    created_at?: string;
}

export interface CartItem extends Product {
    quantity: number;
}
