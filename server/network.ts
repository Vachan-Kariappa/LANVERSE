import os from 'os';

export interface NetworkInterfaceInfo {
  name: string;
  address: string;
  isPrimary: boolean;
  isLoopback: boolean;
}

export interface ServerNetworkInfo {
  port: number;
  primaryIp: string;
  bindAddress: string;
  advertisedAddress: string;
  interfaces: NetworkInterfaceInfo[];
  fullUrl: string;
  wsUrl: string;
  warning?: string;
}

const isIpv4Address = (value: string): boolean => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(value);

function getInterfacePriority(name: string): number {
  const lowered = name.toLowerCase();
  if (lowered.includes('wi-fi') || lowered.includes('wireless') || lowered.includes('wifi')) return 0;
  if (lowered.includes('ethernet') || lowered.includes('lan') || lowered.includes('network')) return 1;
  if (lowered.includes('vbox') || lowered.includes('virtual') || lowered.includes('docker') || lowered.includes('wsl')) return 3;
  return 2;
}

export function getLocalNetworkInterfaces(): NetworkInterfaceInfo[] {
  const interfaces = os.networkInterfaces();
  const results: NetworkInterfaceInfo[] = [];

  for (const [name, netList] of Object.entries(interfaces)) {
    if (!netList) continue;

    for (const net of netList) {
      const address = typeof net.address === 'string' ? net.address.trim() : '';
      if (!isIpv4Address(address)) continue;

      const isLoopback = Boolean(net.internal) || address.startsWith('127.');
      const isLinkLocal = address.startsWith('169.254.');
      const isReserved = address === '0.0.0.0' || address === '255.255.255.255';

      if (isReserved || isLinkLocal) continue;

      const isPrivateLan =
        address.startsWith('192.168.') ||
        address.startsWith('10.') ||
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(address);

      results.push({
        name,
        address,
        isPrimary: false,
        isLoopback
      });

      if (isPrivateLan && !isLoopback) {
        const existing = results[results.length - 1];
        existing.isPrimary = true;
      }
    }
  }

  if (results.length === 0) {
    results.push({
      name: 'loopback',
      address: '127.0.0.1',
      isPrimary: true,
      isLoopback: true
    });
  }

  results.sort((left, right) => {
    const leftLoopback = left.isLoopback ? 1 : 0;
    const rightLoopback = right.isLoopback ? 1 : 0;
    if (leftLoopback !== rightLoopback) return leftLoopback - rightLoopback;

    const leftLan = left.address.startsWith('192.168.') || left.address.startsWith('10.') || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(left.address) ? 0 : 1;
    const rightLan = right.address.startsWith('192.168.') || right.address.startsWith('10.') || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(right.address) ? 0 : 1;
    if (leftLan !== rightLan) return leftLan - rightLan;

    const leftPriority = getInterfacePriority(left.name);
    const rightPriority = getInterfacePriority(right.name);
    if (leftPriority !== rightPriority) return leftPriority - rightPriority;

    return left.address.localeCompare(right.address);
  });

  const primary = results.find(item => !item.isLoopback) || results[0];
  if (primary) {
    primary.isPrimary = true;
    for (const candidate of results) {
      candidate.isPrimary = candidate.address === primary.address;
    }
  }

  return results;
}

export function getServerNetworkInfo(port: number): ServerNetworkInfo {
  const interfaces = getLocalNetworkInterfaces();
  const primary = interfaces.find(item => item.isPrimary) || interfaces[0];
  const advertisedAddress = primary?.address || '127.0.0.1';
  const hasLanAddress = Boolean(interfaces.find(item => !item.isLoopback && item.address !== '0.0.0.0'));

  return {
    port,
    primaryIp: advertisedAddress,
    bindAddress: '0.0.0.0',
    advertisedAddress,
    interfaces,
    fullUrl: `http://${advertisedAddress}:${port}`,
    wsUrl: `ws://${advertisedAddress}:${port}/ws`,
    warning: hasLanAddress ? undefined : 'No LAN IPv4 address detected. Check Wi‑Fi/Ethernet and retry.'
  };
}
