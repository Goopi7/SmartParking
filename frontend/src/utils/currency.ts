/**
 * Currency formatting utilities for Indian Rupees (INR)
 */

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  if (currency === 'INR') {
    // Format Indian Rupees with proper comma separation
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  
  // Fallback for other currencies
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatPrice = (amount: number, currency: string = 'INR'): string => {
  if (currency === 'INR') {
    // Format without currency symbol for display in price lists
    return `₹${new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)}`;
  }
  
  return formatCurrency(amount, currency);
};

export const formatPriceRange = (min: number, max: number, currency: string = 'INR'): string => {
  if (min === max) {
    return formatPrice(min, currency);
  }
  return `${formatPrice(min, currency)} - ${formatPrice(max, currency)}`;
};

export const formatCompactCurrency = (amount: number, currency: string = 'INR'): string => {
  if (currency === 'INR') {
    if (amount >= 10000000) { // 1 crore
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) { // 1 lakh
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) { // 1 thousand
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return formatPrice(amount, currency);
  }
  
  return formatCurrency(amount, currency);
};

export const parseCurrency = (currencyString: string): number => {
  // Remove currency symbols and commas, then parse
  const cleaned = currencyString.replace(/[₹$,]/g, '');
  return parseFloat(cleaned) || 0;
};

// Parking-specific price formatting
export const formatParkingPrice = (hourly: number, daily: number, monthly: number, currency: string = 'INR'): string => {
  return `${formatPrice(hourly, currency)}/hr • ${formatPrice(daily, currency)}/day • ${formatPrice(monthly, currency)}/month`;
};

export const formatBookingTotal = (baseAmount: number, taxes: number, fees: number, discounts: number = 0, currency: string = 'INR'): {
  subtotal: string;
  taxes: string;
  fees: string;
  discounts: string;
  total: string;
} => {
  const total = baseAmount + taxes + fees - discounts;
  
  return {
    subtotal: formatPrice(baseAmount, currency),
    taxes: formatPrice(taxes, currency),
    fees: formatPrice(fees, currency),
    discounts: formatPrice(discounts, currency),
    total: formatPrice(total, currency),
  };
};

export default {
  formatCurrency,
  formatPrice,
  formatPriceRange,
  formatCompactCurrency,
  parseCurrency,
  formatParkingPrice,
  formatBookingTotal,
};