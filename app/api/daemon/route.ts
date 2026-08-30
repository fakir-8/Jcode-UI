import { NextResponse } from 'next/server';
import net from 'net';
import { spawn } from 'child_process';

function checkPort(port: number, host: string = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);

    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(port, host);
  });
}

export async function GET(): Promise<NextResponse> {
  const isOnline = await checkPort(8080);
  return NextResponse.json({
    status: isOnline ? 'online' : 'offline',
    port: 8080,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(): Promise<NextResponse> {
  const isAlreadyOnline = await checkPort(8080);
  if (isAlreadyOnline) {
    return NextResponse.json({
      success: true,
      message: 'Jcode Daemon is already running on port 8080.',
      status: 'online',
    });
  }

  return new Promise<NextResponse>((resolve) => {
    let responded = false;

    try {
      const daemonProcess = spawn('jcode', ['daemon'], {
        detached: true,
        stdio: 'ignore',
      });

      daemonProcess.on('error', (err) => {
        if (!responded) {
          responded = true;
          resolve(
            NextResponse.json(
              {
                success: false,
                message: `'jcode' binary not found on host system (${err.message}). Daemon fallback to Demo Mode.`,
                status: 'demo',
              },
              { status: 200 }
            )
          );
        }
      });

      daemonProcess.unref();

      setTimeout(() => {
        if (!responded) {
          responded = true;
          resolve(
            NextResponse.json({
              success: true,
              message: 'Triggered Jcode Daemon wake command.',
              status: 'starting',
            })
          );
        }
      }, 300);
    } catch (error: any) {
      resolve(
        NextResponse.json(
          {
            success: false,
            message: `Failed to spawn 'jcode daemon': ${error?.message || 'Unknown error'}`,
            status: 'offline',
          },
          { status: 200 }
        )
      );
    }
  });
}
