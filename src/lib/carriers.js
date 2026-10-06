// Mobile carriers used for email-to-SMS: texting an emergency contact from a
// computer goes through the contact's carrier gateway, so we need to know which
// network their number is on. Keys must stay in sync with the gateway map in
// base44/shared/smsGateway.ts on the server.
export const CARRIERS = [
  { key: 'att', label: 'AT&T' },
  { key: 'verizon', label: 'Verizon' },
  { key: 'tmobile', label: 'T-Mobile' },
  { key: 'sprint', label: 'Sprint' },
  { key: 'metro', label: 'Metro by T-Mobile' },
  { key: 'boost', label: 'Boost Mobile' },
  { key: 'cricket', label: 'Cricket' },
  { key: 'googlefi', label: 'Google Fi' },
  { key: 'mint', label: 'Mint Mobile' },
  { key: 'visible', label: 'Visible' },
  { key: 'xfinity', label: 'Xfinity Mobile' },
  { key: 'uscellular', label: 'US Cellular' },
  { key: 'straighttalk', label: 'Straight Talk' },
  { key: 'tracfone', label: 'Tracfone' },
  { key: 'consumer', label: 'Consumer Cellular' },
];

export function carrierLabel(key) {
  return CARRIERS.find((c) => c.key === key)?.label || '';
}