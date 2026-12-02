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
  interfaces: NetworkInterfaceInfo[];
  fullUrl: string;
  wsUrl: string;
}

export function getLocalNetworkInterfaces(): NetworkInterfaceInfo[] {
  const interfaces = os.networkInterfaces();
  const results: NetworkInterfaceInfo[] = [];

  for (const [name, netList] of Object.entries(interfaces)) {
    if (!netList) continue;
    const lowerName = name.toLowerCase();
    const isVirtual =
      lowerName.includes('docker') ||
      lowerName.includes('veth') ||
      lowerName.includes('wsl') ||
      lowerName.includes('vmware') ||
      lowerName.includes('virtualbox') ||
      lowerName.includes('hyper-v');

    for (const net of netList) {
      // Only include IPv4 addresses
      if (net.family === 'IPv4' || (net as any).family === 4) {
        const isLoopback = net.internal || net.address.startsWith('127.');

        // Check if address is private LAN (RFC 1918: 192.168.x.x, 10.x.x.x, 172.16-31.x.x)
        const isLan =
          net.address.startsWith('192.168.') ||
          net.address.startsWith('10.') ||
          /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(net.address);

        results.push({
          name,
          address: net.address,
          isPrimary: !isLoopback && isLan && !isVirtual,
          isLoopback
        });
      }
    }
  }

  // Ensure at least one loopback exists
  if (results.length === 0) {
    results.push({
      name: 'lo',
      address: '127.0.0.1',
      isPrimary: true,
      isLoopback: true
    });
  }

  // If none was picked as primary, pick first non-loopback LAN, or first non-loopback, or fallback
  const hasPrimary = results.some(r => r.isPrimary);
  if (!hasPrimary) {
    const lanCandidate = results.find(r => !r.isLoopback && (
      r.address.startsWith('192.168.') ||
      r.address.startsWith('10.') ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(r.address)
    ));
    if (lanCandidate) {
      lanCandidate.isPrimary = true;
    } else {
      const nonLoop = results.find(r => !r.isLoopback);
      if (nonLoop) {
        nonLoop.isPrimary = true;
      } else if (results[0]) {
        results[0].isPrimary = true;
      }
    }
  }

  return results;
}

export function getServerNetworkInfo(port: number): ServerNetworkInfo {
  const interfaces = getLocalNetworkInterfaces();
  const primary = interfaces.find(i => i.isPrimary) || interfaces[0];
  const primaryIp = primary.address;

  return {
    port,
    primaryIp,
    interfaces,
    fullUrl: `http://${primaryIp}:${port}`,
    wsUrl: `ws://${primaryIp}:${port}/ws`
  };
}
