export const getFullName = (accountInfo = {}) => {
  const first = (accountInfo.first_name || '').trim();
  const last = (accountInfo.last_name || '').trim();
  const combined = [first, last].filter(Boolean).join(' ').trim();

  return combined || accountInfo.name || 'AAC Member';
};

export const normalizeAccountInfo = (accountInfo = {}) => {
  const normalized = { ...accountInfo };
  normalized.first_name = normalized.first_name || '';
  normalized.last_name = normalized.last_name || '';
  normalized.name = getFullName(normalized);
  return normalized;
};
