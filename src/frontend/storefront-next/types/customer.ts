export interface CustomerAddress {
  id: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  zip: string;
  country: string;
  phone?: string;
}

export interface CustomerOrder {
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: number;
  currencyCode: string;
  statusUrl: string;
  /**
   * Siparişteki ürünlerin handle'ları.
   *
   * Berber rafı bunu kullanıyor: alınan ürün rafta açılıyor. Shopify'dan
   * gelmeyen eski siparişlerde boş olabilir, o yüzden isteğe bağlı.
   */
  urunler?: string[];
}

export interface Customer {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  /** Shopify müşteri etiketleri — onaylı toptan ortak kontrolü için */
  tags?: string[];
  defaultAddress?: CustomerAddress;
  addresses: CustomerAddress[];
  orders: CustomerOrder[];
}

export interface AuthSession {
  accessToken: string;
  expiresAt: string;
  customer: Customer;
}
