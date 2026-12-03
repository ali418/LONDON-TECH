import { useTranslation } from 'react-i18next';

/**
 * Currency formatter for Uganda Shilling (UGX)
 */
export const formatUAECurrency = (amount, language = 'ar', showSymbol = true) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return 'UGX 0.00';
  }
  const formattedAmount = parseFloat(amount).toFixed(2);
  return showSymbol ? `UGX ${formattedAmount}` : formattedAmount;
};

export const useCurrencyFormatter = () => {
  const { i18n } = useTranslation();

  const formatCurrency = (amount, showSymbol = true) => {
    return formatUAECurrency(amount, i18n.language, showSymbol);
  };

  const getCurrencySymbol = () => 'UGX';

  const getCurrencyName = () =>
    i18n.language === 'ar' ? 'شيلينغ أوغندي' : 'Uganda Shilling';

  return { formatCurrency, getCurrencySymbol, getCurrencyName };
};

/**
 * Convert digits to Arabic numerals
 */
export const toArabicNumbers = (number) => {
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return number.toString().replace(/[0-9]/g, (digit) => arabicNumbers[digit]);
};

/**
 * Advanced currency formatter
 */
export const formatCurrencyAdvanced = (amount, options = {}) => {
  const {
    language = 'ar',
    showSymbol = true,
    useArabicNumbers = false,
    showCurrencyName = false,
    precision = 2,
  } = options;

  if (amount === null || amount === undefined || isNaN(amount)) {
    return 'UGX 0.00';
  }

  let formattedAmount = parseFloat(amount).toFixed(precision);

  if (useArabicNumbers && language === 'ar') {
    formattedAmount = toArabicNumbers(formattedAmount);
  }

  let result = showSymbol ? `UGX ${formattedAmount}` : formattedAmount;
  if (showCurrencyName) result += language === 'ar' ? ' (شيلينغ أوغندي)' : ' (Uganda Shilling)';
  return result;
};