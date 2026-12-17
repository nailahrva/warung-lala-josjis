import type { StoreSettings, Transaction } from '../types';
import { formatDateTime, formatRupiah } from './format';

// Common BLE service UUIDs used by 58mm / 80mm ESC/POS thermal printers
const PRINTER_SERVICE_UUIDS = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000ae30-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
];

interface BluetoothRemoteGATTCharacteristicLike {
  properties: {
    write: boolean;
    writeWithoutResponse: boolean;
  };
  writeValue(value: BufferSource): Promise<void>;
  writeValueWithoutResponse?(value: BufferSource): Promise<void>;
}

interface BluetoothRemoteGATTServiceLike {
  getCharacteristics(): Promise<BluetoothRemoteGATTCharacteristicLike[]>;
}

interface BluetoothRemoteGATTServerLike {
  connected: boolean;
  connect(): Promise<BluetoothRemoteGATTServerLike>;
  disconnect(): void;
  getPrimaryServices(): Promise<BluetoothRemoteGATTServiceLike[]>;
}

interface BluetoothDeviceLike {
  id: string;
  name?: string;
  gatt?: BluetoothRemoteGATTServerLike;
  addEventListener(type: string, listener: () => void): void;
}

interface NavigatorWithBluetooth extends Navigator {
  bluetooth?: {
    requestDevice(options: {
      acceptAllDevices?: boolean;
      optionalServices?: string[];
    }): Promise<BluetoothDeviceLike>;
  };
}

export interface PrinterConnectionState {
  supported: boolean;
  connected: boolean;
  deviceName: string | null;
}

let connectedDevice: BluetoothDeviceLike | null = null;
let writableCharacteristic: BluetoothRemoteGATTCharacteristicLike | null = null;
const listeners = new Set<(state: PrinterConnectionState) => void>();

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && Boolean((navigator as NavigatorWithBluetooth).bluetooth);
}

export function getPrinterState(): PrinterConnectionState {
  return {
    supported: isWebBluetoothSupported(),
    connected: Boolean(connectedDevice?.gatt?.connected && writableCharacteristic),
    deviceName: connectedDevice?.name || (connectedDevice ? 'Bluetooth Printer' : null),
  };
}

function notifyListeners(): void {
  const state = getPrinterState();
  listeners.forEach((cb) => cb(state));
}

export function subscribePrinterState(cb: (state: PrinterConnectionState) => void): () => void {
  listeners.add(cb);
  cb(getPrinterState());
  return () => {
    listeners.delete(cb);
  };
}

export async function connectBluetoothPrinter(): Promise<PrinterConnectionState> {
  const nav = navigator as NavigatorWithBluetooth;
  if (!nav.bluetooth) {
    throw new Error(
      'Browser ini tidak mendukung Web Bluetooth. Gunakan Google Chrome di Android/Desktop atau gunakan Print Browser.',
    );
  }

  const device = await nav.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: PRINTER_SERVICE_UUIDS,
  });

  if (!device.gatt) {
    throw new Error('Perangkat Bluetooth tidak mendukung koneksi GATT.');
  }

  const server = await device.gatt.connect();
  const services = await server.getPrimaryServices();

  let foundChar: BluetoothRemoteGATTCharacteristicLike | null = null;
  for (const service of services) {
    try {
      const chars = await service.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties.write || ch.properties.writeWithoutResponse) {
          foundChar = ch;
          break;
        }
      }
      if (foundChar) break;
    } catch {
      // Skip unreadable services
    }
  }

  if (!foundChar) {
    device.gatt.disconnect();
    throw new Error(
      'Karakteristik tulis (write) printer tidak ditemukan. Pastikan perangkat adalah printer thermal BLE.',
    );
  }

  connectedDevice = device;
  writableCharacteristic = foundChar;

  device.addEventListener('gattserverdisconnected', () => {
    writableCharacteristic = null;
    notifyListeners();
  });

  notifyListeners();
  return getPrinterState();
}

export function disconnectBluetoothPrinter(): void {
  if (connectedDevice?.gatt?.connected) {
    connectedDevice.gatt.disconnect();
  }
  connectedDevice = null;
  writableCharacteristic = null;
  notifyListeners();
}

function padLine(left: string, right: string, width = 32): string {
  const cleanLeft = left.slice(0, Math.max(0, width - right.length - 1));
  const spaces = Math.max(1, width - cleanLeft.length - right.length);
  return `${cleanLeft}${' '.repeat(spaces)}${right}`;
}

function centerText(text: string, width = 32): string {
  if (text.length >= width) return text.slice(0, width);
  const leftPad = Math.floor((width - text.length) / 2);
  return `${' '.repeat(leftPad)}${text}`;
}

function buildEscPosReceiptBytes(
  transaction: Transaction,
  settings: StoreSettings,
  cashierName = 'Admin',
): Uint8Array {
  const ESC = 0x1b;
  const GS = 0x1d;
  const width = 32; // standard 58mm thermal paper
  const divider = '-'.repeat(width);

  const methodLabel =
    transaction.paymentMethod === 'cash'
      ? 'Cash'
      : transaction.paymentMethod === 'non_cash'
        ? 'Non-Tunai'
        : `Hutang (${transaction.debtStatus === 'paid' ? 'Lunas' : 'Belum Lunas'})`;

  const lines: string[] = [
    centerText(settings.storeName.toUpperCase(), width),
  ];

  if (settings.addressPhone.trim()) {
    // Wrap address/phone to 32 chars
    const addr = settings.addressPhone.trim();
    for (let i = 0; i < addr.length; i += width) {
      lines.push(centerText(addr.slice(i, i + width), width));
    }
  }

  lines.push(divider);
  lines.push(`Tgl     : ${formatDateTime(transaction.date)}`);
  lines.push(`No. Nota: ${transaction.receiptNo}`);
  lines.push(`Kasir   : ${cashierName}`);
  lines.push(`Pembeli : ${transaction.customerName}`);
  lines.push(divider);

  for (const item of transaction.items) {
    lines.push(item.name.slice(0, width));
    const left = `${item.qty} ${item.unit} x ${formatRupiah(item.sellingPrice)}`;
    const right = formatRupiah(item.lineTotal);
    lines.push(padLine(left, right, width));
    if (item.discount > 0) {
      lines.push(padLine('  Diskon', `-${formatRupiah(item.discount)}`, width));
    }
  }

  lines.push(divider);
  lines.push(padLine('TOTAL', formatRupiah(transaction.totalRevenue), width));
  lines.push(padLine('Metode', methodLabel, width));
  lines.push(padLine('Bayar', formatRupiah(transaction.paidAmount), width));
  lines.push(padLine('Kembali', formatRupiah(transaction.changeAmount), width));
  lines.push(divider);
  lines.push(centerText('Terima kasih telah berbelanja!', width));
  lines.push('');
  lines.push('');
  lines.push('');

  const encoder = new TextEncoder();
  const textBytes = encoder.encode(lines.join('\n') + '\n');

  const initCmd = new Uint8Array([ESC, 0x40]); // ESC @ initialize
  const cutCmd = new Uint8Array([GS, 0x56, 0x42, 0x00]); // GS V B 0 partial cut/feed

  const full = new Uint8Array(initCmd.length + textBytes.length + cutCmd.length);
  full.set(initCmd, 0);
  full.set(textBytes, initCmd.length);
  full.set(cutCmd, initCmd.length + textBytes.length);
  return full;
}

export async function printReceiptViaBluetooth(
  transaction: Transaction,
  settings: StoreSettings,
  cashierName = 'Admin',
): Promise<void> {
  if (!isWebBluetoothSupported()) {
    throw new Error(
      'Web Bluetooth tidak didukung di browser ini. Gunakan Print Browser sebagai cadangan.',
    );
  }
  if (!connectedDevice?.gatt?.connected || !writableCharacteristic) {
    throw new Error(
      'Printer belum terhubung. Hubungkan printer di Pengaturan Toko terlebih dahulu, atau gunakan Print Browser.',
    );
  }

  const payload = buildEscPosReceiptBytes(transaction, settings, cashierName);
  const chunkSize = 100; // safe BLE GATT chunk size

  for (let offset = 0; offset < payload.length; offset += chunkSize) {
    const chunk = payload.slice(offset, offset + chunkSize);
    if (
      writableCharacteristic.properties.writeWithoutResponse &&
      writableCharacteristic.writeValueWithoutResponse
    ) {
      await writableCharacteristic.writeValueWithoutResponse(chunk);
    } else {
      await writableCharacteristic.writeValue(chunk);
    }
    // Small delay between chunks so printer buffer does not overflow
    await new Promise((r) => setTimeout(r, 30));
  }
}
